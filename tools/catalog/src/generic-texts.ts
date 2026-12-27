import { describeDatabase } from './db';
import type { Staging } from './staging';

/**
 * Applying the chosen pharmacy text (staging generic_texts) to the DawaBase
 * Generic columns added in Phase 15: indications, sideEffects and, per field,
 * the source and page it came from.
 *
 * The plan is a full sync: every Generic ends up with exactly what staging
 * decided, so a generic that lost its text in a later match run is cleared.
 * Only those six columns are touched; DRAP fields and medicines never are.
 */

export interface GenericText {
  indications: string | null;
  indicationsSource: string | null;
  indicationsSourceUrl: string | null;
  sideEffects: string | null;
  sideEffectsSource: string | null;
  sideEffectsSourceUrl: string | null;
}

export const TEXT_COLUMNS: Array<keyof GenericText> = [
  'indications',
  'indicationsSource',
  'indicationsSourceUrl',
  'sideEffects',
  'sideEffectsSource',
  'sideEffectsSourceUrl',
];

export const EMPTY_TEXT: GenericText = {
  indications: null,
  indicationsSource: null,
  indicationsSourceUrl: null,
  sideEffects: null,
  sideEffectsSource: null,
  sideEffectsSourceUrl: null,
};

export interface WantedText extends GenericText {
  genericId: number;
  genericName: string;
}

export interface CurrentGeneric extends GenericText {
  id: number;
  name: string;
}

export interface GenericTextPlan {
  /** Rows whose six columns change, with their new values. */
  updates: Array<{ id: number; name: string; text: GenericText; kind: 'set' | 'change' | 'clear' }>;
  unchanged: number;
  /** Staging names a generic id that is not in DawaBase, or is under another name. */
  missing: Array<{ genericId: number; genericName: string; found: string | null }>;
}

/** The chosen texts in staging, one entry per generic. */
export function readWantedTexts(db: Staging): WantedText[] {
  const rows = db
    .prepare(`SELECT generic_id, generic_name, field, value, source, source_url FROM generic_texts ORDER BY generic_id, field`)
    .all() as Array<{ generic_id: number; generic_name: string; field: string; value: string; source: string; source_url: string }>;
  const byId = new Map<number, WantedText>();
  for (const r of rows) {
    let w = byId.get(r.generic_id);
    if (!w) {
      w = { genericId: r.generic_id, genericName: r.generic_name, ...EMPTY_TEXT };
      byId.set(r.generic_id, w);
    }
    if (r.field === 'indications') {
      w.indications = r.value;
      w.indicationsSource = r.source;
      w.indicationsSourceUrl = r.source_url;
    } else if (r.field === 'side_effects') {
      w.sideEffects = r.value;
      w.sideEffectsSource = r.source;
      w.sideEffectsSourceUrl = r.source_url;
    } else {
      throw new Error(`generic_texts has an unknown field: ${r.field}`);
    }
  }
  return [...byId.values()];
}

function textOf(g: GenericText): GenericText {
  const t = { ...EMPTY_TEXT };
  for (const c of TEXT_COLUMNS) t[c] = g[c] ?? null;
  return t;
}

const same = (a: GenericText, b: GenericText) => TEXT_COLUMNS.every((c) => (a[c] ?? null) === (b[c] ?? null));
const hasText = (g: GenericText) => TEXT_COLUMNS.some((c) => g[c] !== null);

export function planGenericTexts(wanted: WantedText[], current: CurrentGeneric[]): GenericTextPlan {
  const currentById = new Map(current.map((g) => [g.id, g]));
  const wantedById = new Map<number, WantedText>();
  const plan: GenericTextPlan = { updates: [], unchanged: 0, missing: [] };

  for (const w of wanted) {
    const g = currentById.get(w.genericId);
    if (!g || g.name !== w.genericName) {
      plan.missing.push({ genericId: w.genericId, genericName: w.genericName, found: g ? g.name : null });
      continue;
    }
    wantedById.set(w.genericId, w);
  }

  for (const g of [...current].sort((a, b) => a.id - b.id)) {
    const before = textOf(g);
    const w = wantedById.get(g.id);
    const after = w ? textOf(w) : { ...EMPTY_TEXT };
    if (same(before, after)) {
      if (hasText(before)) plan.unchanged++;
      continue;
    }
    const kind = !hasText(before) ? 'set' : hasText(after) ? 'change' : 'clear';
    plan.updates.push({ id: g.id, name: g.name, text: after, kind });
  }
  return plan;
}

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

/**
 * The URL to write with, if it names a local database; anything else throws.
 * Prisma's ?schema= parameter is dropped, since pg does not know it.
 */
export function localDatabaseUrl(url: string): string {
  let host: string;
  try {
    host = new URL(url).hostname;
  } catch {
    throw new Error('DATABASE_URL cannot be parsed');
  }
  if (!LOCAL_HOSTS.has(host)) {
    throw new Error(`refusing to write to ${describeDatabase(url)}: apply:generic-texts writes only to a local database`);
  }
  return url.replace(/([?&])schema=[^&]*&?/, '$1').replace(/[?&]$/, '');
}
