import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'csv-parse/sync';

export interface CuratedRow {
  name: string;
  generic: string;
  dosageForm: string;
  strength: string;
  packSize: string;
  sourceUrl: string;
}

/** Rows of a curated CSV in prisma/import, the reference an adapter must reproduce. */
export function curatedRows(file: string): CuratedRow[] {
  const text = readFileSync(join(__dirname, '..', '..', 'prisma', 'import', file), 'utf-8');
  return parse(text, { columns: true, comment: '#', skip_empty_lines: true, trim: true }) as CuratedRow[];
}
