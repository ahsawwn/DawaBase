import path from 'node:path';
import { writeChunks, DEFAULT_CHUNK_SIZE, type CanonicalRow, type ExportPart } from '../export';
import { paths } from '../paths';
import { getRun, latestRun, openStaging, transaction, type Run, type Staging } from '../staging';
import { DRAP_SOURCE_CODE } from './drap-normalize';
import { SOURCE } from './drap-price';

/**
 * export:drap: export candidates of a normalized DRAP run → CSV parts of 500
 * rows for `pnpm --filter api run data:import`.
 *
 * Parts are written in a stable order (by raw page and row), so exporting the
 * same run again gives the same parts. Category and description are left
 * blank: DRAP's Category is a pricing group, and DRAP has no descriptions.
 */

export const exportRunName = (run: Pick<Run, 'run_date'>) => `drap-${run.run_date}`;
export const batchPrefix = (run: Pick<Run, 'run_date'>) => `bulk-drap-${run.run_date}`;

interface CandidateRow {
  id: number;
  brand: string;
  generic_names: string;
  manufacturer_canonical: string;
  dosage_form_enum: string;
  strength: string;
  pack_size: string | null;
  price_pkr: string | null;
  source_record_id: string | null;
  source_url: string | null;
}

export function candidates(db: Staging, runId: number): CandidateRow[] {
  return db
    .prepare(
      `SELECT n.id, n.brand, n.generic_names, n.manufacturer_canonical, n.dosage_form_enum,
              n.strength, n.pack_size, n.price_pkr, n.source_record_id, n.source_url
         FROM normalized_products n JOIN raw_products r ON r.id = n.raw_product_id
        WHERE n.run_id = ? AND n.skip_reason IS NULL
        ORDER BY r.page_no, r.row_no`,
    )
    .all(runId) as unknown as CandidateRow[];
}

export function toCanonical(row: CandidateRow): CanonicalRow {
  const generics = JSON.parse(row.generic_names) as string[];
  if (generics.length !== 1) throw new Error(`normalized row ${row.id}: expected one generic`);
  return {
    name: row.brand,
    generic: generics[0],
    manufacturer: row.manufacturer_canonical,
    category: null,
    dosageForm: row.dosage_form_enum,
    strength: row.strength,
    packSize: row.pack_size,
    pricePkr: row.price_pkr,
    description: null,
    sourceCode: DRAP_SOURCE_CODE,
    sourceRecordId: row.source_record_id,
    sourceUrl: row.source_url,
  };
}

export function exportRun(db: Staging, run: Run, size = DEFAULT_CHUNK_SIZE): ExportPart[] {
  const rows = candidates(db, run.id);
  const parts = writeChunks(rows.map(toCanonical), {
    run: exportRunName(run),
    source: DRAP_SOURCE_CODE,
    date: run.run_date,
    batchPrefix: batchPrefix(run),
    size,
    comments: (part, total) => [
      'Source: DRAP PharmaPrice Index, https://e.dra.gov.pk/public/price',
      'sourceCode: drap (see docs/curation/sources/drap.md)',
      'licenseType: government-published',
      `Date accessed: ${run.run_date}. Bulk export part ${part} of ${total}, from tools/catalog (staging run #${run.id}).`,
      'category and description are left blank: DRAP Category is a pricing group, and DRAP has no descriptions.',
      'Only HIGH and MEDIUM confidence, single-ingredient rows from DML companies, one pack per medicine, not already in DawaBase.',
    ],
  });
  transaction(db, () => {
    db.prepare('UPDATE normalized_products SET exported = 0 WHERE run_id = ?').run(run.id);
    const mark = db.prepare('UPDATE normalized_products SET exported = 1 WHERE id = ?');
    for (const r of rows) mark.run(r.id);
  });
  return parts;
}

export async function main(argv: string[]): Promise<number> {
  const list = argv.filter((a) => a !== '--');
  let date: string | null = null;
  for (let i = 0; i < list.length; i++) {
    if (list[i] === '--date') date = list[++i] ?? null;
    else if (list[i] === '-h' || list[i] === '--help') {
      console.log('Usage: pnpm --filter catalog run export:drap [-- --date YYYY-MM-DD]');
      return 0;
    } else throw new Error(`unknown option ${list[i]}`);
  }
  const db = openStaging();
  const run = date ? getRun(db, SOURCE, date) : latestRun(db, SOURCE);
  if (!run) throw new Error(`no ${SOURCE} run${date ? ` on ${date}` : ''}`);
  const parts = exportRun(db, run);
  console.log(`run #${run.id} ${SOURCE} ${run.run_date}: ${parts.reduce((s, p) => s + p.rows, 0)} rows in ${parts.length} parts`);
  for (const p of parts) {
    console.log(`  part ${String(p.part).padStart(3, '0')}  ${p.rows} rows  ${path.relative(paths.root(), p.file).split(path.sep).join('/')}  batch ${p.batchName}`);
  }
  return 0;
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
