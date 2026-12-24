import fs from 'node:fs';
import { paths } from './paths';

/**
 * Canonical rows → CSV chunks that `pnpm --filter api run data:import` reads.
 * Columns and order follow docs/importing.md (the same header the curated
 * CSVs in apps/api/prisma/import use).
 */

export const CSV_COLUMNS = [
  'name',
  'generic',
  'manufacturer',
  'category',
  'dosageForm',
  'strength',
  'packSize',
  'pricePkr',
  'description',
  'sourceCode',
  'sourceRecordId',
  'sourceUrl',
] as const;
export type CsvColumn = (typeof CSV_COLUMNS)[number];
export type CanonicalRow = Partial<Record<CsvColumn, string | null>> & {
  name: string;
  generic: string;
  manufacturer: string;
  dosageForm: string;
  strength: string;
  sourceCode: string;
};

export const DEFAULT_CHUNK_SIZE = 500;

function cell(value: string | null | undefined): string {
  const s = value ?? '';
  return /[",\r\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** One CSV document: "# " comment lines, the header, then the rows. */
export function toCsv(rows: CanonicalRow[], comments: string[] = []): string {
  const lines = comments.map((c) => `# ${c}`);
  lines.push(CSV_COLUMNS.join(','));
  for (const row of rows) lines.push(CSV_COLUMNS.map((col) => cell(row[col])).join(','));
  return lines.join('\n') + '\n';
}

export function chunk<T>(items: T[], size: number = DEFAULT_CHUNK_SIZE): T[][] {
  if (size < 1) throw new Error('chunk size must be at least 1');
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

export interface ExportPart {
  part: number;
  file: string;
  rows: number;
  /** Label for data:import --batch-name. */
  batchName: string;
}

/**
 * Writes rows as numbered parts of at most `size` rows into
 * data/catalog/exports/<run>/dawabase-<source>-<date>-part-NNN.csv.
 * Rows must already be in a stable order so re-exports give the same parts.
 */
export function writeChunks(
  rows: CanonicalRow[],
  opts: {
    run: string;
    source: string;
    date: string;
    batchPrefix: string;
    comments?: (part: number, total: number) => string[];
    size?: number;
  },
): ExportPart[] {
  fs.mkdirSync(paths.exportsDir(opts.run), { recursive: true });
  const parts = chunk(rows, opts.size ?? DEFAULT_CHUNK_SIZE);
  return parts.map((partRows, i) => {
    const part = i + 1;
    const file = paths.exportPart(opts.run, opts.source, opts.date, part);
    fs.writeFileSync(file, toCsv(partRows, opts.comments?.(part, parts.length) ?? []));
    return {
      part,
      file,
      rows: partRows.length,
      batchName: `${opts.batchPrefix}-part-${String(part).padStart(3, '0')}`,
    };
  });
}
