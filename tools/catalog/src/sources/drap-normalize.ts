import fs from 'node:fs';
import path from 'node:path';
import { describeDatabase, databaseUrl, readSnapshot, withDb } from '../db';
import {
  canonicalManufacturers,
  choosePack,
  clusterGenerics,
  medicineKey,
} from '../dedupe';
import { normalizeDrapRow, type NormalizedRow } from '../normalize';
import { paths } from '../paths';
import {
  getRun,
  latestRun,
  logConflict,
  logMatch,
  openStaging,
  transaction,
  type Staging,
} from '../staging';
import { SOURCE } from './drap-price';

/**
 * normalize:drap: raw DRAP rows → normalized_products, with conflicts and
 * match_log, ready for export. Reads DawaBase (read-only) for existing
 * generics, manufacturers and medicines. Re-running replaces the run's
 * normalized data.
 *
 * A row is an export candidate only when it is HIGH or MEDIUM confidence,
 * single-ingredient, from a DML company, the chosen pack of its canonical
 * medicine, and not already in DawaBase (create-only export).
 */

export type SkipReason =
  | 'low-confidence'
  | 'combination'
  | 'dsl-company'
  | 'no-licence'
  | 'other-pack'
  | 'duplicate'
  | 'existing-medicine';

interface RawRow {
  id: number;
  page_no: number;
  row_no: number;
  raw_name: string;
  raw_composition: string | null;
  raw_manufacturer: string | null;
  licence_type: string | null;
  raw_pack: string | null;
  raw_price: string | null;
  reg_no: string | null;
  effective_from: string | null;
  source_url: string;
}

interface Working {
  raw: RawRow;
  n: NormalizedRow;
  generic: string | null;
  manufacturer: string | null;
  skip: SkipReason | null;
  /** For other-pack / duplicate: the raw id of the row kept instead. */
  keptId?: number;
  existingId?: number;
}

export const DRAP_SOURCE_CODE = 'drap';

function parseArgs(argv: string[]): { date: string | null } {
  const list = argv.filter((a) => a !== '--');
  let date: string | null = null;
  for (let i = 0; i < list.length; i++) {
    if (list[i] === '--date') date = list[++i] ?? null;
    else if (list[i] === '-h' || list[i] === '--help') {
      console.log('Usage: pnpm --filter catalog run normalize:drap [-- --date YYYY-MM-DD]');
      process.exit(0);
    } else throw new Error(`unknown option ${list[i]}`);
  }
  if (date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('--date needs YYYY-MM-DD');
  return { date };
}

export interface NormalizeStats {
  raw_rows: number;
  confidence: Record<string, number>;
  skipped: Record<string, number>;
  canonical_medicines: number;
  duplicates_collapsed: number;
  export_candidates: number;
  export_confidence: Record<string, number>;
  manufacturer_merge_groups: number;
  manufacturer_variants_merged: number;
  generic_case_merges: number;
  generic_spelling_merges: number;
  new_generics: number;
  new_manufacturers: number;
}

function count<T extends string>(items: T[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const i of items) out[i] = (out[i] ?? 0) + 1;
  return out;
}

export async function main(argv: string[]): Promise<number> {
  const args = parseArgs(argv);
  const db = openStaging();
  const run = args.date ? getRun(db, SOURCE, args.date) : latestRun(db, SOURCE);
  if (!run) throw new Error(`no ${SOURCE} run${args.date ? ` on ${args.date}` : ''}; crawl first`);
  console.log(`run #${run.id} ${SOURCE} ${run.run_date}`);

  console.log(`reading DawaBase (read-only) at ${describeDatabase(databaseUrl())}`);
  const snapshot = await withDb(readSnapshot);
  console.log(
    `  ${snapshot.generics.length} generics, ${snapshot.manufacturers.length} manufacturers, ${snapshot.medicines.length} medicines`,
  );

  const raws = db
    .prepare(
      `SELECT id, page_no, row_no, raw_name, raw_composition, raw_manufacturer, licence_type,
              raw_pack, raw_price, reg_no, effective_from, source_url
         FROM raw_products WHERE run_id = ? ORDER BY page_no, row_no`,
    )
    .all(run.id) as unknown as RawRow[];

  // 1. Row by row.
  const rows: Working[] = raws.map((raw) => {
    const n = normalizeDrapRow(
      {
        rawName: raw.raw_name,
        rawComposition: raw.raw_composition,
        rawManufacturer: raw.raw_manufacturer,
        licenceType: raw.licence_type,
        rawPack: raw.raw_pack,
        rawPrice: raw.raw_price,
        regNo: raw.reg_no,
        effectiveFrom: raw.effective_from,
      },
      snapshot.generics,
    );
    return { raw, n, generic: n.genericNames[0] ?? null, manufacturer: n.manufacturer, skip: null };
  });

  // 2. Manufacturers: one display name per company.
  const manufacturers = canonicalManufacturers(
    rows.map((r) => r.manufacturer).filter((m): m is string => m !== null),
    snapshot.manufacturers,
  );
  for (const r of rows) if (r.manufacturer) r.manufacturer = manufacturers.map.get(r.manufacturer)!;

  // 3. Generics: one spelling per ingredient (single-ingredient rows only).
  const singles = rows.filter((r) => r.n.confidence !== 'LOW' && !r.n.combination && r.generic);
  const genericCounts = new Map<string, number>();
  for (const r of singles) genericCounts.set(r.generic!, (genericCounts.get(r.generic!) ?? 0) + 1);
  const generics = clusterGenerics(genericCounts, snapshot.generics);
  const spellingFrom = new Set(generics.merges.filter((m) => m.kind === 'spelling').map((m) => m.from));
  for (const r of singles) {
    const before = r.generic!;
    r.generic = generics.map.get(before) ?? before;
    if (r.generic.toLowerCase() !== before.toLowerCase() || spellingFrom.has(before)) {
      r.n.notes.push(`generic spelling "${before}" merged into "${r.generic}"`);
      if (r.n.confidence === 'HIGH') r.n.confidence = 'MEDIUM';
    }
  }

  // 4. Skip reasons, in order.
  for (const r of rows) {
    if (r.n.confidence === 'LOW') r.skip = 'low-confidence';
    else if (r.n.combination) r.skip = 'combination';
    else if (r.raw.licence_type === 'DSL') r.skip = 'dsl-company';
    else if (r.raw.licence_type !== 'DML') r.skip = 'no-licence';
  }

  // 5. One row per canonical medicine: (brand, strength, form, manufacturer).
  const groups = new Map<string, Working[]>();
  for (const r of rows) {
    if (r.skip) continue;
    const key = medicineKey(r.n.brand!, r.n.strength!, r.n.dosageFormEnum!, r.manufacturer!);
    const list = groups.get(key) ?? [];
    list.push(r);
    groups.set(key, list);
  }
  for (const list of groups.values()) {
    if (list.length === 1) continue;
    const kept = choosePack(
      list.map((r) => ({ id: r.raw.id, effectiveFrom: r.n.effectiveFrom, packCount: r.n.packCount, r })),
    ).r;
    for (const r of list) {
      if (r === kept) continue;
      r.skip = r.raw.reg_no === kept.raw.reg_no ? 'other-pack' : 'duplicate';
      r.keptId = kept.raw.id;
    }
  }

  // 6. Create-only: rows already in DawaBase are not exported.
  const existing = new Map(
    snapshot.medicines.map((m) => [medicineKey(m.name, m.strength, m.dosageForm, m.manufacturer), m.id]),
  );
  for (const [key, list] of groups) {
    const id = existing.get(key);
    if (id === undefined) continue;
    for (const r of list) {
      if (r.skip) continue;
      r.skip = 'existing-medicine';
      r.existingId = id;
    }
  }

  // 7. Store.
  const normalizedIds = new Map<number, number>();
  transaction(db, () => store(db, run.id, rows, normalizedIds, manufacturers.merges, generics.merges));
  const jsonl = paths.normalized(SOURCE, run.run_date);
  fs.mkdirSync(path.dirname(jsonl), { recursive: true });
  fs.writeFileSync(
    jsonl,
    rows
      .map((r) =>
        JSON.stringify({
          rawProductId: r.raw.id,
          brand: r.n.brand,
          strength: r.n.strength,
          dosageForm: r.n.dosageFormEnum,
          generic: r.generic,
          genericNames: r.n.genericNames,
          manufacturer: r.manufacturer,
          packSize: r.n.packSize,
          pricePkr: r.n.pricePkr,
          regNo: r.n.regNo,
          effectiveFrom: r.n.effectiveFrom,
          confidence: r.n.confidence,
          skipReason: r.skip,
          notes: r.n.notes,
        }),
      )
      .join('\n') + '\n',
  );

  const candidates = rows.filter((r) => !r.skip);
  const knownGenerics = new Set(snapshot.generics.map((g) => g.toLowerCase()));
  const knownManufacturers = new Set(snapshot.manufacturers);
  const stats: NormalizeStats = {
    raw_rows: rows.length,
    confidence: count(rows.map((r) => r.n.confidence)),
    skipped: count(rows.filter((r) => r.skip).map((r) => r.skip!)),
    canonical_medicines: groups.size,
    duplicates_collapsed: rows.filter((r) => r.skip === 'other-pack' || r.skip === 'duplicate').length,
    export_candidates: candidates.length,
    export_confidence: count(candidates.map((r) => r.n.confidence)),
    manufacturer_merge_groups: manufacturers.merges.length,
    manufacturer_variants_merged: manufacturers.merges.reduce(
      (s, m) => s + m.variants.filter((v) => v.name !== m.chosen).length,
      0,
    ),
    generic_case_merges: generics.merges.filter((m) => m.kind === 'case').length,
    generic_spelling_merges: generics.merges.filter((m) => m.kind === 'spelling').length,
    new_generics: new Set(candidates.map((r) => r.generic!.toLowerCase()).filter((g) => !knownGenerics.has(g))).size,
    new_manufacturers: new Set(candidates.map((r) => r.manufacturer!).filter((m) => !knownManufacturers.has(m))).size,
  };
  console.log(JSON.stringify(stats, null, 2));
  console.log(`normalized rows written to ${path.relative(paths.root(), jsonl).split(path.sep).join('/')}`);
  return 0;
}

function store(
  db: Staging,
  runId: number,
  rows: Working[],
  normalizedIds: Map<number, number>,
  manufacturerMerges: ReturnType<typeof canonicalManufacturers>['merges'],
  genericMerges: ReturnType<typeof clusterGenerics>['merges'],
): void {
  db.prepare('DELETE FROM match_log WHERE run_id = ?').run(runId);
  db.prepare('DELETE FROM conflicts WHERE run_id = ?').run(runId);
  db.prepare('DELETE FROM normalized_products WHERE run_id = ?').run(runId);
  const insert = db.prepare(
    `INSERT INTO normalized_products (run_id, raw_product_id, brand, strength, dosage_form,
       dosage_form_enum, generic_names, generic_raw, manufacturer_canonical, category, pack_size,
       pack_count, price_pkr, reg_no, effective_from, confidence, source, source_record_id,
       source_url, image_url, image_local_path, exported, skip_reason, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, 0, ?, ?)`,
  );
  for (const r of rows) {
    const genericNames = r.n.combination ? r.n.genericNames : r.generic ? [r.generic] : [];
    const res = insert.run(
      runId,
      r.raw.id,
      r.n.brand,
      r.n.strength,
      r.n.dosageForm,
      r.n.dosageFormEnum,
      JSON.stringify(genericNames),
      r.n.genericRaw,
      r.manufacturer,
      r.n.packSize,
      r.n.packCount,
      r.n.pricePkr,
      r.n.regNo,
      r.n.effectiveFrom,
      r.n.confidence,
      DRAP_SOURCE_CODE,
      r.n.regNo,
      r.raw.source_url,
      r.skip,
      r.n.notes.length ? r.n.notes.join('; ') : null,
    );
    normalizedIds.set(r.raw.id, Number(res.lastInsertRowid));
  }

  for (const m of manufacturerMerges) {
    for (const v of m.variants) {
      if (v.name === m.chosen) continue;
      logConflict(db, {
        runId, normalizedId: null, kind: 'manufacturer-merge', field: 'manufacturer',
        valueA: `${v.name} (${v.count} rows)`, valueB: m.chosen,
        sourceA: SOURCE, sourceB: m.chosenFrom === 'dawabase' ? 'dawabase' : SOURCE,
      });
    }
  }
  for (const g of genericMerges) {
    logConflict(db, {
      runId, normalizedId: null, kind: 'generic-spelling', field: 'generic',
      valueA: `${g.from} (${g.fromCount} rows)`, valueB: `${g.to} (${g.toCount} rows)`,
      sourceA: SOURCE, sourceB: SOURCE,
    });
  }
  for (const r of rows) {
    const id = normalizedIds.get(r.raw.id)!;
    if (r.skip === 'other-pack' || r.skip === 'duplicate') {
      const kept = rows.find((k) => k.raw.id === r.keptId)!;
      logConflict(db, {
        runId, normalizedId: id, kind: r.skip === 'other-pack' ? 'pack' : 'dedupe',
        field: r.skip === 'other-pack' ? 'pack_size' : 'reg_no',
        valueA: r.skip === 'other-pack' ? `${r.n.packSize} @ ${r.n.pricePkr}` : r.n.regNo,
        valueB: r.skip === 'other-pack' ? `${kept.n.packSize} @ ${kept.n.pricePkr}` : kept.n.regNo,
        sourceA: SOURCE, sourceB: SOURCE,
      });
    }
    if (r.skip === 'existing-medicine') {
      logConflict(db, {
        runId, normalizedId: id, kind: 'existing-medicine', field: 'medicine',
        valueA: r.n.regNo, valueB: String(r.existingId), sourceA: SOURCE, sourceB: 'dawabase',
      });
      logMatch(db, runId, id, r.existingId!, 'existing-key', 1);
    } else if (!r.skip) {
      logMatch(db, runId, id, null, 'no-match', null);
    }
  }
}

if (require.main === module) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (err) => {
      console.error(err instanceof Error ? err.message : err);
      process.exit(1);
    },
  );
}
