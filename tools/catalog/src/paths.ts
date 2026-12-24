import path from 'node:path';

/** Repository root: tools/catalog/src → ../../.. */
export const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');

/** Root of the staging tree. Override with CATALOG_DIR (tests use a temp dir). */
export function catalogDir(): string {
  return process.env.CATALOG_DIR ?? path.join(REPO_ROOT, 'data', 'catalog');
}

/** Zero-pads a number, e.g. pad(7, 4) → "0007". */
export function pad(n: number, width: number): string {
  return String(n).padStart(width, '0');
}

/** UTC calendar date as yyyy-mm-dd. */
export function isoDate(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export const paths = {
  root: () => catalogDir(),
  stagingDb: () => path.join(catalogDir(), 'staging.db'),
  rawDir: (source: string, date: string) =>
    path.join(catalogDir(), 'raw', source, date),
  /** Raw snapshots are gzipped; sha256 in meta.json is of the uncompressed body. */
  rawPage: (source: string, date: string, pageNo: number) =>
    path.join(catalogDir(), 'raw', source, date, `page-${pad(pageNo, 4)}.html.gz`),
  rawMeta: (source: string, date: string) =>
    path.join(catalogDir(), 'raw', source, date, 'meta.json'),
  normalized: (source: string, date: string) =>
    path.join(catalogDir(), 'normalized', `${source}-${date}.jsonl`),
  imagesDir: (source: string, brandSlug: string) =>
    path.join(catalogDir(), 'images', source, brandSlug),
  exportsDir: (run: string) => path.join(catalogDir(), 'exports', run),
  exportPart: (run: string, source: string, date: string, part: number) =>
    path.join(
      catalogDir(),
      'exports',
      run,
      `dawabase-${source}-${date}-part-${pad(part, 3)}.csv`,
    ),
};
