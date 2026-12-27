import { chooseGenericTexts, readTextRecords, saveGenericTexts } from '../enrich';
import { databaseUrl, describeDatabase, readDrapMedicineIds, readGenerics, readMedicineCountsByGeneric, withDb } from '../db';
import { buildDrapIndex, formEnum, linkGeneric, matchBrand, type DrapRow } from '../matcher';
import { latestRun, logEnrichmentConflict, openStaging, transaction, type Staging } from '../staging';
import { SOURCE as DRAP_PRICE_SOURCE } from './drap-price';

/**
 * Matches the latest crawl of each pharmacy source against DawaBase:
 *   - brand level, to a DRAP registration in staging, then to the Medicine
 *     imported from it (Medicine.sourceRecordId = reg_no);
 *   - generic level, to an existing DawaBase Generic;
 * then picks the clinical text per generic (Dawaai first, DVAGO fills gaps).
 *
 * Reads Postgres (read-only) and writes only staging.db.
 *
 *   pnpm --filter catalog run match [-- --source dawaai|dvago]
 */

/** Product types that are medicines: Dawaai's JSON-LD "Drug", DVAGO's "Medicine" category. */
const MEDICINE_TYPES = new Set(['Drug', 'Medicine']);

const CONFIDENCE: Record<string, string> = {
  'brand+strength+form+mf': 'HIGH',
  'brand+strength+form': 'MEDIUM',
  'brand+strength': 'LOW',
};

function drapRows(db: Staging): DrapRow[] {
  const run = latestRun(db, DRAP_PRICE_SOURCE);
  if (!run) throw new Error('no DRAP run in staging: run crawl:drap-price and normalize:drap first');
  const rows = db
    .prepare(
      `SELECT reg_no, brand, strength, dosage_form_enum, manufacturer_canonical
         FROM normalized_products WHERE run_id = ? AND reg_no IS NOT NULL AND brand IS NOT NULL`,
    )
    .all(run.id) as Array<{ reg_no: string; brand: string; strength: string | null; dosage_form_enum: string | null; manufacturer_canonical: string | null }>;
  return rows.map((r) => ({ regNo: r.reg_no, brand: r.brand, strength: r.strength, form: r.dosage_form_enum, manufacturer: r.manufacturer_canonical }));
}

interface RecordRow {
  id: number;
  source: string;
  product_type: string | null;
  name: string | null;
  generic: string | null;
  manufacturer: string | null;
  strength: string | null;
  dosage_form: string | null;
  indications: string | null;
  side_effects: string | null;
}

const bump = (o: Record<string, number>, k: string) => (o[k] = (o[k] ?? 0) + 1);

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const i = argv.indexOf('--source');
  const only = i >= 0 ? argv[i + 1] : null;
  const sources = only ? [only] : ['dawaai', 'dvago'];

  const db = openStaging();
  const index = buildDrapIndex(drapRows(db));
  const url = databaseUrl();
  console.log(`DawaBase (read-only): ${describeDatabase(url)}`);
  const { generics, medicineIds, counts } = await withDb(async (pg) => ({
    generics: await readGenerics(pg),
    medicineIds: await readDrapMedicineIds(pg),
    counts: await readMedicineCountsByGeneric(pg),
  }));
  const genericNames = generics.map((g) => g.name);
  const genericId = new Map(generics.map((g) => [g.name, g.id]));
  console.log(`DRAP staging brands: ${index.size}; DawaBase generics: ${generics.length}; DRAP medicines: ${medicineIds.size}`);

  const update = db.prepare(
    `UPDATE enrichment_records SET matched_reg_no = ?, matched_medicine_id = ?, match_method = ?, match_score = ?,
       matched_generic_id = ?, matched_generic = ?, generic_match_method = ?, confidence = ? WHERE id = ?`,
  );

  for (const source of sources) {
    const run = latestRun(db, source);
    if (!run) {
      console.log(`${source}: no crawl in staging; skipped`);
      continue;
    }
    const records = db
      .prepare(
        `SELECT id, source, product_type, name, generic, manufacturer, strength, dosage_form, indications, side_effects
           FROM enrichment_records WHERE run_id = ? ORDER BY page_no`,
      )
      .all(run.id) as unknown as RecordRow[];
    const brand: Record<string, number> = {};
    const generic: Record<string, number> = {};
    const medicines = new Set<number>();
    let notImported = 0;
    transaction(db, () => {
      db.prepare(
        `DELETE FROM enrichment_conflicts WHERE kind = 'ambiguous-match'
           AND record_id IN (SELECT id FROM enrichment_records WHERE run_id = ?)`,
      ).run(run.id);
      for (const r of records) {
        if (!MEDICINE_TYPES.has(r.product_type ?? '')) {
          update.run(null, null, 'not-medicine', 0, null, null, null, null, r.id);
          bump(brand, 'not-medicine');
          continue;
        }
        const m = matchBrand({ brand: r.name, strength: r.strength, form: formEnum(r.dosage_form), manufacturer: r.manufacturer }, index);
        const medicineId = m.regNo ? (medicineIds.get(m.regNo) ?? null) : null;
        if (m.regNo && medicineId === null) notImported++;
        if (medicineId !== null) medicines.add(medicineId);
        if (m.method === 'ambiguous') {
          logEnrichmentConflict(db, {
            recordId: r.id,
            kind: 'ambiguous-match',
            field: 'reg_no',
            valueA: m.candidates.join(', '),
            valueB: [r.name, r.strength, r.dosage_form, r.manufacturer].join(' | '),
            sourceA: 'drap',
            sourceB: source,
          });
        }
        const g = linkGeneric(r.generic, genericNames);
        const gid = g.generic ? (genericId.get(g.generic) ?? null) : null;
        update.run(m.regNo, medicineId, m.method, m.score, gid, g.generic, g.method, CONFIDENCE[m.method] ?? null, r.id);
        bump(brand, m.method);
        bump(generic, g.method + (g.method === 'exact' || g.method === 'spelling' ? (r.indications || r.side_effects ? ' (with text)' : ' (no text)') : ''));
      }
    });
    console.log(`${source} run ${run.run_date}: ${records.length} records`);
    console.log(`  brand level:   ${JSON.stringify(brand)}`);
    console.log(`  matched to a DRAP registration but that registration was not imported: ${notImported}`);
    console.log(`  unique Medicine ids matched at brand level: ${medicines.size}`);
    console.log(`  generic level: ${JSON.stringify(generic)}`);
  }

  const { choices, conflicts } = chooseGenericTexts(readTextRecords(db));
  saveGenericTexts(db, choices, conflicts);
  const gens = new Set(choices.map((c) => c.genericId));
  const covered = [...gens].reduce((n, g) => n + (counts.get(g) ?? 0), 0);
  const byField: Record<string, number> = {};
  for (const c of choices) bump(byField, `${c.field} from ${c.source}`);
  console.log(`generic texts: ${gens.size} generics (${JSON.stringify(byField)}), covering ${covered} DawaBase medicines`);
  const conflictCounts = db.prepare('SELECT kind, COUNT(*) AS n FROM enrichment_conflicts GROUP BY kind ORDER BY kind').all();
  console.log(`conflicts: ${JSON.stringify(conflictCounts.map((r) => ({ ...r })))}`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
