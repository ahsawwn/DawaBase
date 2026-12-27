import { collapse } from './normalize';
import { logEnrichmentConflict, transaction, type Staging } from './staging';

/**
 * Choosing the clinical text stored per DawaBase Generic.
 *
 * Every pharmacy page for a single-ingredient product carries indications and
 * side effects for that ingredient; many brands share the same text. For each
 * generic and field:
 *   - within one source, the text most of its pages share wins (ties go to the
 *     earliest record), and other texts are logged as text-variant conflicts;
 *   - across sources, the first source in SOURCE_ORDER that has the field
 *     wins (Dawaai, then DVAGO); a differing text from the other source is
 *     logged as source-disagree. Texts are never merged or rewritten.
 */

export const SOURCE_ORDER = ['dawaai', 'dvago'] as const;
export type TextField = 'indications' | 'side_effects';
export const TEXT_FIELDS: TextField[] = ['indications', 'side_effects'];

export interface TextRecord {
  id: number;
  source: string;
  sourceUrl: string;
  genericId: number;
  genericName: string;
  indications: string | null;
  sideEffects: string | null;
}

export interface TextChoice {
  genericId: number;
  genericName: string;
  field: TextField;
  value: string;
  source: string;
  sourceUrl: string;
  recordId: number;
  /** Pages of the chosen source with this exact text. */
  support: number;
  /** Distinct texts the chosen source had for this generic and field. */
  variants: number;
}

export interface TextConflict {
  recordId: number;
  kind: 'text-variant' | 'source-disagree';
  field: TextField;
  valueA: string;
  valueB: string;
  sourceA: string;
  sourceB: string;
}

/**
 * Dawaai's stock text for products it has no side-effect data on. It says
 * nothing about the medicine, so it must not beat a real list from DVAGO.
 */
const NO_KNOWN_SIDE_EFFECTS = /^this medicine has no known side effects\b/i;

/**
 * Placeholder or empty text ("N/A", "-", a few characters, the stock
 * "no known side effects" text) is not a value.
 */
export function usableText(s: string | null | undefined): string | null {
  if (!s) return null;
  const t = s.replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (t.length < 10 || /^(?:n\/?a|none|nil|not available|-+)$/i.test(t)) return null;
  if (NO_KNOWN_SIDE_EFFECTS.test(t)) return null;
  return t;
}

/** Comparison key: same words, ignoring case, spacing and punctuation. */
function sameText(s: string): string {
  return collapse(s.toLowerCase().replace(/[^a-z0-9]+/g, ' '));
}

const valueOf = (r: TextRecord, f: TextField) => usableText(f === 'indications' ? r.indications : r.sideEffects);

interface Group {
  value: string;
  recordId: number;
  sourceUrl: string;
  count: number;
}

/** Texts of one source for one field, most common first (ties: earliest record). */
function rank(records: TextRecord[], field: TextField): Group[] {
  const groups = new Map<string, Group>();
  for (const r of [...records].sort((a, b) => a.id - b.id)) {
    const v = valueOf(r, field);
    if (!v) continue;
    const k = sameText(v);
    const g = groups.get(k);
    if (g) g.count++;
    else groups.set(k, { value: v, recordId: r.id, sourceUrl: r.sourceUrl, count: 1 });
  }
  return [...groups.values()].sort((a, b) => b.count - a.count || a.recordId - b.recordId);
}

export function chooseGenericTexts(records: TextRecord[]): { choices: TextChoice[]; conflicts: TextConflict[] } {
  const byGeneric = new Map<number, TextRecord[]>();
  for (const r of records) {
    const list = byGeneric.get(r.genericId);
    if (list) list.push(r);
    else byGeneric.set(r.genericId, [r]);
  }
  const choices: TextChoice[] = [];
  const conflicts: TextConflict[] = [];
  for (const [genericId, list] of [...byGeneric.entries()].sort((a, b) => a[0] - b[0])) {
    for (const field of TEXT_FIELDS) {
      const ranked = SOURCE_ORDER.map((s) => ({ source: s, groups: rank(list.filter((r) => r.source === s), field) }));
      const winner = ranked.find((r) => r.groups.length > 0);
      if (!winner) continue;
      const top = winner.groups[0];
      choices.push({
        genericId,
        genericName: list[0].genericName,
        field,
        value: top.value,
        source: winner.source,
        sourceUrl: top.sourceUrl,
        recordId: top.recordId,
        support: top.count,
        variants: winner.groups.length,
      });
      for (const other of winner.groups.slice(1)) {
        conflicts.push({ recordId: other.recordId, kind: 'text-variant', field, valueA: top.value, valueB: other.value, sourceA: winner.source, sourceB: winner.source });
      }
      for (const r of ranked) {
        if (r === winner || r.groups.length === 0) continue;
        const theirs = r.groups[0];
        if (sameText(theirs.value) !== sameText(top.value)) {
          conflicts.push({ recordId: theirs.recordId, kind: 'source-disagree', field, valueA: top.value, valueB: theirs.value, sourceA: winner.source, sourceB: r.source });
        }
      }
    }
  }
  return { choices, conflicts };
}

/** Matched records with clinical text, as the chooser takes them. */
export function readTextRecords(db: Staging): TextRecord[] {
  const rows = db
    .prepare(
      `SELECT id, source, source_url, matched_generic_id, matched_generic, indications, side_effects
         FROM enrichment_records
        WHERE matched_generic_id IS NOT NULL AND (indications IS NOT NULL OR side_effects IS NOT NULL)`,
    )
    .all() as Array<{
    id: number;
    source: string;
    source_url: string;
    matched_generic_id: number;
    matched_generic: string;
    indications: string | null;
    side_effects: string | null;
  }>;
  return rows.map((r) => ({
    id: r.id,
    source: r.source,
    sourceUrl: r.source_url,
    genericId: r.matched_generic_id,
    genericName: r.matched_generic,
    indications: r.indications,
    sideEffects: r.side_effects,
  }));
}

/** Replaces generic_texts and the text conflicts with a fresh decision. */
export function saveGenericTexts(db: Staging, choices: TextChoice[], conflicts: TextConflict[]): void {
  const now = new Date().toISOString();
  transaction(db, () => {
    db.exec('DELETE FROM generic_texts');
    db.exec(`DELETE FROM enrichment_conflicts WHERE kind IN ('text-variant', 'source-disagree')`);
    const insert = db.prepare(
      `INSERT INTO generic_texts (generic_id, generic_name, field, value, source, source_url, record_id, support, variants, decided_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const c of choices) {
      insert.run(c.genericId, c.genericName, c.field, c.value, c.source, c.sourceUrl, c.recordId, c.support, c.variants, now);
    }
    for (const c of conflicts) {
      logEnrichmentConflict(db, { recordId: c.recordId, kind: c.kind, field: c.field, valueA: c.valueA, valueB: c.valueB, sourceA: c.sourceA, sourceB: c.sourceB });
    }
  });
}
