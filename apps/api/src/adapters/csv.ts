import { MedicineRecord } from './types';

/** Column order of docs/importing.md and the curated CSVs. */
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
export type CsvRecord = MedicineRecord & { description?: string; sourceCode: string };

function cell(value: string | undefined): string {
  const v = value ?? '';
  return /[",\r\n]/.test(v) || /^\s|\s$/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/** The one CSV writer every adapter shares, so all refresh files have the same format. */
export function toCsv(records: CsvRecord[], comments: string[] = []): string {
  const lines = comments.map((c) => `# ${c}`);
  lines.push(CSV_COLUMNS.join(','));
  for (const r of records) lines.push(CSV_COLUMNS.map((c) => cell(r[c])).join(','));
  return `${lines.join('\n')}\n`;
}
