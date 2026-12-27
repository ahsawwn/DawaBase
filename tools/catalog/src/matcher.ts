import { findDoseStrengths, findForm, ingredientName, levenshtein, manufacturerKey, matchGeneric } from './normalize';

/**
 * Matching pharmacy products to DawaBase.
 *
 * Neither Dawaai nor DVAGO publishes the DRAP registration number, so the
 * exact key is unavailable. Two matches are made instead:
 *
 * - brand level: a pharmacy product to one DRAP registration (brand +
 *   strength + form, with the manufacturer as the tie-breaker). The reg_no
 *   links it to the Medicine whose sourceRecordId holds it.
 * - generic level: the pharmacy's single-ingredient generic to an existing
 *   DawaBase Generic. Indications and side effects describe the molecule,
 *   so this is the level the clinical text is stored at.
 */

/** "Panadol Extra" → "panadolextra": lowercase, letters and digits only. */
export function brandKey(s: string | null | undefined): string {
  return (s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** "500mg" == "500 mg" == "500 MG"; "100mg|5ml" == "100 mg/5 ml". */
export function strengthKey(s: string | null | undefined): string {
  if (!s) return '';
  const found = findDoseStrengths(s.replace(/\|/g, '/'))[0]?.text ?? s;
  return found.toLowerCase().replace(/\s+/g, '');
}

/** Manufacturer key without legal words; its first word is what pharmacies and DRAP share. */
function mfFirstWord(s: string | null | undefined): string {
  return manufacturerKey(s ?? '').split(' ')[0] ?? '';
}

export interface DrapRow {
  regNo: string;
  brand: string;
  strength: string | null;
  form: string | null;
  manufacturer: string | null;
}

export type DrapIndex = Map<string, DrapRow[]>;

export function buildDrapIndex(rows: Iterable<DrapRow>): DrapIndex {
  const index: DrapIndex = new Map();
  for (const r of rows) {
    const k = brandKey(r.brand);
    if (!k) continue;
    const list = index.get(k);
    if (list) list.push(r);
    else index.set(k, [r]);
  }
  return index;
}

export interface PharmacyProduct {
  brand: string | null;
  strength: string | null;
  /** A DawaBase dosage-form enum value (TABLET, INJECTION, …), or null. */
  form: string | null;
  manufacturer: string | null;
}

export type BrandMethod =
  | 'brand+strength+form+mf'
  | 'brand+strength+form'
  | 'brand+strength'
  | 'ambiguous'
  | 'unmatched';

export interface BrandMatch {
  method: BrandMethod;
  regNo: string | null;
  /** Registration numbers that tied (ambiguous) or were considered. */
  candidates: string[];
  score: number;
  reason: string | null;
}

function distinctRegs(rows: DrapRow[]): string[] {
  return [...new Set(rows.map((r) => r.regNo))];
}

/**
 * Several registrations tie: keep the ones whose manufacturer is closest.
 * Returns one reg_no only when a single registration is strictly closest.
 */
function closestManufacturer(rows: DrapRow[], manufacturer: string | null): string | null {
  if (!manufacturer) return null;
  const want = manufacturerKey(manufacturer);
  const best = new Map<string, number>();
  for (const r of rows) {
    const d = levenshtein(manufacturerKey(r.manufacturer ?? ''), want);
    best.set(r.regNo, Math.min(d, best.get(r.regNo) ?? Infinity));
  }
  const sorted = [...best.entries()].sort((a, b) => a[1] - b[1]);
  return sorted.length === 1 || sorted[0][1] < sorted[1][1] ? sorted[0][0] : null;
}

const unmatched = (reason: string, candidates: string[] = []): BrandMatch => ({
  method: 'unmatched',
  regNo: null,
  candidates,
  score: 0,
  reason,
});

/**
 * Brand-level match, strictest key first:
 *   1. brand + strength + form + manufacturer (first word)
 *   2. brand + strength + form (manufacturer missing or spelled differently)
 *   3. brand + strength, accepted only if exactly one registration has it
 * A tie at a level goes to the closest manufacturer; if that doesn't settle
 * it the product is ambiguous (logged, never guessed).
 */
export function matchBrand(p: PharmacyProduct, index: DrapIndex): BrandMatch {
  const rows = index.get(brandKey(p.brand)) ?? [];
  if (rows.length === 0) return unmatched('brand not in DRAP');
  const st = strengthKey(p.strength);
  if (!st) return unmatched('no strength', distinctRegs(rows));

  const sameStrength = rows.filter((r) => strengthKey(r.strength) === st);
  const full = p.form ? sameStrength.filter((r) => r.form === p.form) : [];
  const mf = mfFirstWord(p.manufacturer);
  const fullMf = mf ? full.filter((r) => mfFirstWord(r.manufacturer) === mf) : [];

  const levels: Array<[Exclude<BrandMethod, 'ambiguous' | 'unmatched'>, DrapRow[], number]> = [
    ['brand+strength+form+mf', fullMf, 1],
    ['brand+strength+form', full, 0.8],
    ['brand+strength', sameStrength, 0.6],
  ];
  for (const [method, list, score] of levels) {
    const regs = distinctRegs(list);
    if (regs.length === 1) return { method, regNo: regs[0], candidates: regs, score, reason: null };
    if (regs.length > 1) {
      const pick = closestManufacturer(list, p.manufacturer);
      if (pick) return { method, regNo: pick, candidates: regs, score: score - 0.1, reason: 'closest manufacturer' };
      return { method: 'ambiguous', regNo: null, candidates: regs, score: 0, reason: `${regs.length} registrations at ${method}` };
    }
  }
  return unmatched('brand in DRAP, strength/form differ', distinctRegs(rows));
}

export type GenericMethod = 'exact' | 'spelling' | 'combination' | 'unmatched';

export interface GenericLink {
  method: GenericMethod;
  generic: string | null;
}

/** "Paracetamol + Caffeine", "Piperacillin , Tazobactam", "Imipenem / Cilastatin". */
const COMBINATION = /\s*(?:[,+\/&;]|\band\b|\bwith\b)\s*/i;

/**
 * The pharmacy's generic linked to an existing DawaBase Generic. Only single
 * ingredients are linked (a combination's text is about the combination), and
 * only to a generic that already exists: a pharmacy never creates one.
 */
export function linkGeneric(raw: string | null | undefined, existing: readonly string[]): GenericLink {
  const text = (raw ?? '').trim();
  if (!text) return { method: 'unmatched', generic: null };
  if (text.split(COMBINATION).filter((p) => /[a-z]{3}/i.test(p)).length > 1) {
    return { method: 'combination', generic: null };
  }
  // Without salts first ("Diclofenac Sodium" → "Diclofenac"), then as
  // written (some DawaBase generics keep their salt: "Tamsulosin HCl"), then
  // without a route word ("Isotretinoin Oral").
  const cleaned = ingredientName(text);
  const tries = [cleaned, text, (cleaned ?? text).replace(ROUTE_WORD, '')].filter(
    (t, i, all): t is string => !!t && t.length > 2 && all.indexOf(t) === i,
  );
  for (const t of tries) {
    const m = matchGeneric(t, existing);
    if (m.method !== 'new') return { method: m.method, generic: m.name };
  }
  return { method: 'unmatched', generic: null };
}

/** "Isotretinoin Oral", "Clotrimazole Topical": the route is not part of the generic. */
const ROUTE_WORD = /\s+(?:oral|topical|ophthalmic|nasal|vaginal|rectal|iv|im)$/i;

/** The DawaBase dosage-form enum for a pharmacy's form text ("tablet", "Injection 4ml"). */
export function formEnum(text: string | null | undefined): string | null {
  return text ? (findForm(text)?.form ?? null) : null;
}
