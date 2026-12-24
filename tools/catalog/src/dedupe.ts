import { levenshtein, manufacturerKey } from './normalize';

/**
 * Cross-row clean-up for a normalized dataset: one display name per
 * manufacturer, one spelling per generic, and one row per canonical medicine.
 * Every merge is returned so it can be logged to `conflicts` for review.
 */

// --------------------------------------------------------------- manufacturer

export interface ManufacturerMerge {
  key: string;
  chosen: string;
  /** Where the chosen name came from: an existing DawaBase manufacturer, or the most frequent spelling. */
  chosenFrom: 'dawabase' | 'most-frequent';
  variants: Array<{ name: string; count: number }>;
}

/**
 * Maps every manufacturer spelling to one display name. Spellings are the
 * same company when manufacturerKey() agrees ("(Pvt.) Ltd." vs "Pvt Ltd").
 * An existing DawaBase name wins; otherwise the most frequent spelling.
 */
export function canonicalManufacturers(
  names: string[],
  existing: readonly string[],
): { map: Map<string, string>; merges: ManufacturerMerge[] } {
  const counts = new Map<string, number>();
  for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1);
  const groups = new Map<string, Array<{ name: string; count: number }>>();
  for (const [name, count] of counts) {
    const key = manufacturerKey(name);
    const list = groups.get(key) ?? [];
    list.push({ name, count });
    groups.set(key, list);
  }
  const existingByKey = new Map(existing.map((e) => [manufacturerKey(e), e]));
  const map = new Map<string, string>();
  const merges: ManufacturerMerge[] = [];
  for (const [key, variants] of groups) {
    variants.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    const fromDb = existingByKey.get(key);
    const chosen = fromDb ?? variants[0].name;
    for (const v of variants) map.set(v.name, chosen);
    if (variants.length > 1 || variants[0].name !== chosen) {
      merges.push({ key, chosen, chosenFrom: fromDb ? 'dawabase' : 'most-frequent', variants });
    }
  }
  return { map, merges };
}

// --------------------------------------------------------------------- generic

export interface GenericMerge {
  from: string;
  to: string;
  fromCount: number;
  toCount: number;
  kind: 'case' | 'spelling';
}

/**
 * A spelling is merged only into a much more common name: at least 5 times as
 * common for a spelling seen up to 5 times, at least 20 times for one seen up
 * to 10 times. More common spellings are never merged.
 */
export function spellingRatio(rareCount: number): number | null {
  if (rareCount <= 5) return 5;
  if (rareCount <= 10) return 20;
  return null;
}

/** "Vitamin" → "Vitamin D" adds a word: a different name, not a spelling. */
function addsAWord(a: string, b: string): boolean {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return long.startsWith(`${short} `) || long.endsWith(` ${short}`);
}

/**
 * One spelling per generic.
 * Case: "Folic acid" and "Folic Acid" are one name; an existing DawaBase name
 * wins, else the most frequent.
 * Spelling: a rare name ("Linzolid", 3 rows) joins a much more common one
 * ("Linezolid", 60 rows) when they're within two edits, start with the same
 * two letters, and only one such name exists. Two common names are never
 * merged (e.g. Prednisolone and Prednisone, or Cefixime and Cefepime).
 */
export function clusterGenerics(
  counts: Map<string, number>,
  existing: readonly string[],
): { map: Map<string, string>; merges: GenericMerge[] } {
  const merges: GenericMerge[] = [];
  const map = new Map<string, string>();
  const existingLower = new Map(existing.map((e) => [e.toLowerCase(), e]));

  // 1. Case.
  const byLower = new Map<string, Array<{ name: string; count: number }>>();
  for (const [name, count] of counts) {
    const list = byLower.get(name.toLowerCase()) ?? [];
    list.push({ name, count });
    byLower.set(name.toLowerCase(), list);
  }
  const caseCanon = new Map<string, { name: string; count: number }>();
  for (const [lower, variants] of byLower) {
    variants.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    const name = existingLower.get(lower) ?? variants[0].name;
    const total = variants.reduce((s, v) => s + v.count, 0);
    caseCanon.set(lower, { name, count: total });
    for (const v of variants) {
      map.set(v.name, name);
      if (v.name !== name) merges.push({ from: v.name, to: name, fromCount: v.count, toCount: total, kind: 'case' });
    }
  }

  // 2. Spelling: rare names into much more common ones.
  const canon = [...caseCanon.values()];
  const spelling = new Map<string, string>();
  for (const rare of canon) {
    const lower = rare.name.toLowerCase();
    const ratio = spellingRatio(rare.count);
    if (existingLower.has(lower) || lower.length < 7 || ratio === null) continue;
    const targets = canon.filter((c) => {
      if (c === rare || c.count < ratio * rare.count) return false;
      const cl = c.name.toLowerCase();
      return cl.slice(0, 2) === lower.slice(0, 2) && levenshtein(cl, lower) <= 2 && !addsAWord(cl, lower);
    });
    if (targets.length !== 1) continue;
    const to = targets[0];
    spelling.set(rare.name, to.name);
    merges.push({ from: rare.name, to: to.name, fromCount: rare.count, toCount: to.count, kind: 'spelling' });
  }

  // 3. Resolve chains ("Ondesteron" → "Ondansteron" → "Ondansetron").
  const resolve = (name: string): string => {
    const seen = new Set<string>();
    while (spelling.has(name) && !seen.has(name)) {
      seen.add(name);
      name = spelling.get(name)!;
    }
    return name;
  };
  for (const [variant, target] of map) map.set(variant, resolve(target));
  for (const m of merges) if (m.kind === 'spelling') m.to = resolve(m.to);
  return { map, merges };
}

// ---------------------------------------------------------------------- packs

export interface PackChoice {
  id: number;
  effectiveFrom: string | null;
  packCount: number | null;
}

/**
 * Chooses the row to export among rows of one canonical medicine: the newest
 * Effective From date, then the smallest pack, then the first row seen.
 */
export function choosePack<T extends PackChoice>(rows: T[]): T {
  return [...rows].sort((a, b) => {
    const da = a.effectiveFrom ?? '';
    const db = b.effectiveFrom ?? '';
    if (da !== db) return da < db ? 1 : -1;
    const pa = a.packCount ?? Number.MAX_SAFE_INTEGER;
    const pb = b.packCount ?? Number.MAX_SAFE_INTEGER;
    if (pa !== pb) return pa - pb;
    return a.id - b.id;
  })[0];
}

/** Key of a canonical medicine, and of the importer's unique key: name, strength, form, manufacturer. */
export function medicineKey(name: string, strength: string, dosageForm: string, manufacturer: string): string {
  return [name.toLowerCase(), strength.toLowerCase(), dosageForm, manufacturerKey(manufacturer)].join('|');
}
