import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { paths } from './paths';

/**
 * Local staging database (SQLite, via Node's built-in node:sqlite).
 *
 * Everything a crawl or normalize run produces lands here first. Nothing in
 * this file talks to Postgres: canonical rows only reach DawaBase through the
 * CSV chunks that export.ts writes and data:import loads.
 */

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS runs (
  id           INTEGER PRIMARY KEY,
  source       TEXT NOT NULL,
  run_date     TEXT NOT NULL,
  started_at   TEXT NOT NULL,
  finished_at  TEXT,
  pages_ok     INTEGER NOT NULL DEFAULT 0,
  pages_failed INTEGER NOT NULL DEFAULT 0,
  notes        TEXT,
  UNIQUE (source, run_date)
);

CREATE TABLE IF NOT EXISTS raw_pages (
  run_id     INTEGER NOT NULL REFERENCES runs(id),
  page_no    INTEGER NOT NULL,
  url        TEXT NOT NULL,
  status     INTEGER,
  bytes      INTEGER,
  sha256     TEXT,
  path       TEXT,
  rows       INTEGER,
  error      TEXT,
  fetched_at TEXT NOT NULL,
  PRIMARY KEY (run_id, page_no)
);

CREATE TABLE IF NOT EXISTS raw_products (
  id               INTEGER PRIMARY KEY,
  run_id           INTEGER NOT NULL REFERENCES runs(id),
  source           TEXT NOT NULL,
  page_no          INTEGER NOT NULL,
  row_no           INTEGER NOT NULL,
  raw_name         TEXT NOT NULL,
  raw_composition  TEXT,
  raw_manufacturer TEXT,
  licence_type     TEXT,
  licence_no       TEXT,
  raw_category     TEXT,
  raw_pack         TEXT,
  raw_price        TEXT,
  reg_no           TEXT,
  effective_from   TEXT,
  source_url       TEXT NOT NULL,
  raw_json         TEXT NOT NULL,
  UNIQUE (run_id, page_no, row_no)
);
CREATE INDEX IF NOT EXISTS raw_products_reg_no ON raw_products(reg_no);

CREATE TABLE IF NOT EXISTS normalized_products (
  id                     INTEGER PRIMARY KEY,
  run_id                 INTEGER NOT NULL REFERENCES runs(id),
  raw_product_id         INTEGER NOT NULL REFERENCES raw_products(id),
  brand                  TEXT,
  strength               TEXT,
  dosage_form            TEXT,
  dosage_form_enum       TEXT,
  generic_names          TEXT NOT NULL DEFAULT '[]',
  generic_raw            TEXT,
  manufacturer_canonical TEXT,
  category               TEXT,
  pack_size              TEXT,
  pack_count             INTEGER,
  price_pkr              TEXT,
  reg_no                 TEXT,
  effective_from         TEXT,
  confidence             TEXT NOT NULL,
  source                 TEXT NOT NULL,
  source_record_id       TEXT,
  source_url             TEXT,
  image_url              TEXT,
  image_local_path       TEXT,
  exported               INTEGER NOT NULL DEFAULT 0,
  skip_reason            TEXT,
  notes                  TEXT,
  UNIQUE (run_id, raw_product_id)
);

CREATE TABLE IF NOT EXISTS conflicts (
  id            INTEGER PRIMARY KEY,
  run_id        INTEGER NOT NULL REFERENCES runs(id),
  normalized_id INTEGER REFERENCES normalized_products(id),
  kind          TEXT NOT NULL,
  field         TEXT NOT NULL,
  value_a       TEXT,
  value_b       TEXT,
  source_a      TEXT,
  source_b      TEXT,
  resolved      INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS match_log (
  id            INTEGER PRIMARY KEY,
  run_id        INTEGER NOT NULL REFERENCES runs(id),
  normalized_id INTEGER NOT NULL REFERENCES normalized_products(id),
  medicine_id   INTEGER,
  match_method  TEXT NOT NULL,
  score         REAL
);
`;

/**
 * Pharmacy enrichment (Phase 15). Additive: only new tables, each created if
 * missing, so opening an older staging.db upgrades it in place.
 *
 * enrichment_urls is the product URL list a run discovered, frozen in order:
 * raw_pages.page_no is the url's seq, which is what makes a crawl resumable.
 */
export const ENRICHMENT_SCHEMA = `
CREATE TABLE IF NOT EXISTS enrichment_urls (
  run_id INTEGER NOT NULL REFERENCES runs(id),
  seq    INTEGER NOT NULL,
  url    TEXT NOT NULL,
  PRIMARY KEY (run_id, seq),
  UNIQUE (run_id, url)
);

CREATE TABLE IF NOT EXISTS enrichment_records (
  id                   INTEGER PRIMARY KEY,
  run_id               INTEGER NOT NULL REFERENCES runs(id),
  page_no              INTEGER NOT NULL,
  source               TEXT NOT NULL,
  source_record_id     TEXT,
  source_url           TEXT NOT NULL,
  raw_json             TEXT NOT NULL,
  product_type         TEXT,
  name                 TEXT,
  title                TEXT,
  generic              TEXT,
  manufacturer         TEXT,
  strength             TEXT,
  dosage_form          TEXT,
  price                TEXT,
  indications          TEXT,
  side_effects         TEXT,
  image_url            TEXT,
  matched_reg_no       TEXT,
  matched_medicine_id  INTEGER,
  match_method         TEXT,
  match_score          REAL,
  matched_generic_id   INTEGER,
  matched_generic      TEXT,
  generic_match_method TEXT,
  confidence           TEXT,
  UNIQUE (run_id, page_no)
);
CREATE INDEX IF NOT EXISTS enrichment_records_generic ON enrichment_records(matched_generic_id);

CREATE TABLE IF NOT EXISTS enrichment_conflicts (
  id        INTEGER PRIMARY KEY,
  record_id INTEGER REFERENCES enrichment_records(id),
  kind      TEXT NOT NULL,
  field     TEXT NOT NULL,
  value_a   TEXT,
  value_b   TEXT,
  source_a  TEXT,
  source_b  TEXT
);

CREATE TABLE IF NOT EXISTS image_downloads (
  id            INTEGER PRIMARY KEY,
  url           TEXT NOT NULL UNIQUE,
  source        TEXT NOT NULL,
  record_id     INTEGER REFERENCES enrichment_records(id),
  medicine_id   INTEGER,
  local_path    TEXT,
  sha1          TEXT,
  bytes         INTEGER,
  stored_bytes  INTEGER,
  status        INTEGER,
  error         TEXT,
  downloaded_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS image_downloads_sha1 ON image_downloads(sha1);

CREATE TABLE IF NOT EXISTS generic_texts (
  id            INTEGER PRIMARY KEY,
  generic_id    INTEGER NOT NULL,
  generic_name  TEXT NOT NULL,
  field         TEXT NOT NULL,
  value         TEXT NOT NULL,
  source        TEXT NOT NULL,
  source_url    TEXT NOT NULL,
  record_id     INTEGER NOT NULL REFERENCES enrichment_records(id),
  support       INTEGER NOT NULL,
  variants      INTEGER NOT NULL,
  decided_at    TEXT NOT NULL,
  UNIQUE (generic_id, field)
);
`;

export type Staging = DatabaseSync;

export function openStaging(file: string = paths.stagingDb()): Staging {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  // busy_timeout: two crawls (Dawaai and DVAGO) may write at the same time;
  // a writer waits up to 30 s for the other's transaction instead of failing.
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 30000;');
  db.exec(SCHEMA);
  db.exec(ENRICHMENT_SCHEMA);
  return db;
}

/** Runs fn inside one transaction; rolls back if it throws. */
export function transaction<T>(db: Staging, fn: () => T): T {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export interface Run {
  id: number;
  source: string;
  run_date: string;
  started_at: string;
  finished_at: string | null;
  pages_ok: number;
  pages_failed: number;
}

/**
 * One run per (source, date). Starting again on the same date resumes that
 * run, so pages already fetched are skipped.
 */
export function startRun(db: Staging, source: string, runDate: string): Run {
  db.prepare(
    `INSERT INTO runs (source, run_date, started_at) VALUES (?, ?, ?)
     ON CONFLICT (source, run_date) DO UPDATE SET finished_at = NULL`,
  ).run(source, runDate, new Date().toISOString());
  return db
    .prepare('SELECT * FROM runs WHERE source = ? AND run_date = ?')
    .get(source, runDate) as unknown as Run;
}

export function getRun(db: Staging, source: string, runDate: string): Run | undefined {
  return db
    .prepare('SELECT * FROM runs WHERE source = ? AND run_date = ?')
    .get(source, runDate) as unknown as Run | undefined;
}

/** Latest run of a source, by date. */
export function latestRun(db: Staging, source: string): Run | undefined {
  return db
    .prepare('SELECT * FROM runs WHERE source = ? ORDER BY run_date DESC LIMIT 1')
    .get(source) as unknown as Run | undefined;
}

/** Recounts pages from raw_pages and stamps finished_at. */
export function finishRun(db: Staging, runId: number): Run {
  db.prepare(
    `UPDATE runs SET
       pages_ok     = (SELECT COUNT(*) FROM raw_pages WHERE run_id = ? AND status = 200 AND error IS NULL),
       pages_failed = (SELECT COUNT(*) FROM raw_pages WHERE run_id = ? AND (status IS NULL OR status <> 200 OR error IS NOT NULL)),
       finished_at  = ?
     WHERE id = ?`,
  ).run(runId, runId, new Date().toISOString(), runId);
  return db.prepare('SELECT * FROM runs WHERE id = ?').get(runId) as unknown as Run;
}

export interface RawPageRow {
  pageNo: number;
  url: string;
  status: number | null;
  bytes: number | null;
  sha256: string | null;
  path: string | null;
  rows: number | null;
  error: string | null;
}

export function recordPage(db: Staging, runId: number, page: RawPageRow): void {
  db.prepare(
    `INSERT INTO raw_pages (run_id, page_no, url, status, bytes, sha256, path, rows, error, fetched_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (run_id, page_no) DO UPDATE SET
       url = excluded.url, status = excluded.status, bytes = excluded.bytes,
       sha256 = excluded.sha256, path = excluded.path, rows = excluded.rows,
       error = excluded.error, fetched_at = excluded.fetched_at`,
  ).run(
    runId,
    page.pageNo,
    page.url,
    page.status,
    page.bytes,
    page.sha256,
    page.path,
    page.rows,
    page.error,
    new Date().toISOString(),
  );
}

/** Pages of this run that were fetched and parsed without error. */
export function pagesDone(db: Staging, runId: number): Set<number> {
  const rows = db
    .prepare(
      'SELECT page_no FROM raw_pages WHERE run_id = ? AND status = 200 AND error IS NULL',
    )
    .all(runId) as Array<{ page_no: number }>;
  return new Set(rows.map((r) => r.page_no));
}

export interface RawProductInput {
  rowNo: number;
  rawName: string;
  rawComposition: string | null;
  rawManufacturer: string | null;
  licenceType: string | null;
  licenceNo: string | null;
  rawCategory: string | null;
  rawPack: string | null;
  rawPrice: string | null;
  regNo: string | null;
  effectiveFrom: string | null;
  sourceUrl: string;
  rawJson: unknown;
}

/** Replaces the products of one page (so re-fetching a page never duplicates rows). */
export function replacePageProducts(
  db: Staging,
  runId: number,
  source: string,
  pageNo: number,
  rows: RawProductInput[],
): void {
  db.prepare('DELETE FROM raw_products WHERE run_id = ? AND page_no = ?').run(runId, pageNo);
  const insert = db.prepare(
    `INSERT INTO raw_products (run_id, source, page_no, row_no, raw_name, raw_composition,
       raw_manufacturer, licence_type, licence_no, raw_category, raw_pack, raw_price,
       reg_no, effective_from, source_url, raw_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  for (const r of rows) {
    insert.run(
      runId,
      source,
      pageNo,
      r.rowNo,
      r.rawName,
      r.rawComposition,
      r.rawManufacturer,
      r.licenceType,
      r.licenceNo,
      r.rawCategory,
      r.rawPack,
      r.rawPrice,
      r.regNo,
      r.effectiveFrom,
      r.sourceUrl,
      JSON.stringify(r.rawJson),
    );
  }
}

export interface ConflictInput {
  runId: number;
  normalizedId: number | null;
  kind: 'pack' | 'manufacturer-merge' | 'dedupe' | 'existing-medicine' | 'generic-spelling';
  field: string;
  valueA: string | null;
  valueB: string | null;
  sourceA: string | null;
  sourceB: string | null;
}

export function logConflict(db: Staging, c: ConflictInput): void {
  db.prepare(
    `INSERT INTO conflicts (run_id, normalized_id, kind, field, value_a, value_b, source_a, source_b)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(c.runId, c.normalizedId, c.kind, c.field, c.valueA, c.valueB, c.sourceA, c.sourceB);
}

export function logMatch(
  db: Staging,
  runId: number,
  normalizedId: number,
  medicineId: number | null,
  method: string,
  score: number | null,
): void {
  db.prepare(
    `INSERT INTO match_log (run_id, normalized_id, medicine_id, match_method, score)
     VALUES (?, ?, ?, ?, ?)`,
  ).run(runId, normalizedId, medicineId, method, score);
}

// ------------------------------------------------------------ enrichment

/**
 * Freezes the run's product URL list on first call; later calls (a resumed
 * run) keep the stored list so seq numbers, and so raw_pages, stay valid.
 * Returns the stored list in seq order.
 */
export function setRunUrls(db: Staging, runId: number, urls: string[]): string[] {
  const existing = runUrls(db, runId);
  if (existing.length > 0) return existing;
  transaction(db, () => {
    const insert = db.prepare('INSERT INTO enrichment_urls (run_id, seq, url) VALUES (?, ?, ?)');
    urls.forEach((u, i) => insert.run(runId, i + 1, u));
  });
  return urls;
}

export function runUrls(db: Staging, runId: number): string[] {
  const rows = db
    .prepare('SELECT url FROM enrichment_urls WHERE run_id = ? ORDER BY seq')
    .all(runId) as Array<{ url: string }>;
  return rows.map((r) => r.url);
}

/** Pages of this run that reached an outcome we don't refetch (saved, 404 or dead). */
export function pagesSettled(db: Staging, runId: number): Set<number> {
  const rows = db
    .prepare(
      `SELECT page_no FROM raw_pages WHERE run_id = ?
         AND ((status = 200 AND error IS NULL) OR status = 404 OR error = 'dead-page')`,
    )
    .all(runId) as Array<{ page_no: number }>;
  return new Set(rows.map((r) => r.page_no));
}

export interface EnrichmentRecordInput {
  pageNo: number;
  source: string;
  sourceRecordId: string | null;
  sourceUrl: string;
  rawJson: unknown;
  productType: string | null;
  name: string | null;
  title: string | null;
  generic: string | null;
  manufacturer: string | null;
  strength: string | null;
  dosageForm: string | null;
  price: string | null;
  indications: string | null;
  sideEffects: string | null;
  imageUrl: string | null;
}

/** One record per page of a run; re-parsing a page replaces its record. */
export function upsertEnrichmentRecord(db: Staging, runId: number, r: EnrichmentRecordInput): number {
  db.prepare(
    `INSERT INTO enrichment_records (run_id, page_no, source, source_record_id, source_url, raw_json,
       product_type, name, title, generic, manufacturer, strength, dosage_form, price,
       indications, side_effects, image_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (run_id, page_no) DO UPDATE SET
       source_record_id = excluded.source_record_id, source_url = excluded.source_url,
       raw_json = excluded.raw_json, product_type = excluded.product_type, name = excluded.name,
       title = excluded.title, generic = excluded.generic, manufacturer = excluded.manufacturer,
       strength = excluded.strength, dosage_form = excluded.dosage_form, price = excluded.price,
       indications = excluded.indications, side_effects = excluded.side_effects,
       image_url = excluded.image_url`,
  ).run(
    runId,
    r.pageNo,
    r.source,
    r.sourceRecordId,
    r.sourceUrl,
    JSON.stringify(r.rawJson),
    r.productType,
    r.name,
    r.title,
    r.generic,
    r.manufacturer,
    r.strength,
    r.dosageForm,
    r.price,
    r.indications,
    r.sideEffects,
    r.imageUrl,
  );
  const row = db
    .prepare('SELECT id FROM enrichment_records WHERE run_id = ? AND page_no = ?')
    .get(runId, r.pageNo) as { id: number };
  return row.id;
}

export interface EnrichmentConflictInput {
  recordId: number | null;
  kind: 'ambiguous-match' | 'text-variant' | 'source-disagree';
  field: string;
  valueA: string | null;
  valueB: string | null;
  sourceA: string | null;
  sourceB: string | null;
}

export function logEnrichmentConflict(db: Staging, c: EnrichmentConflictInput): void {
  db.prepare(
    `INSERT INTO enrichment_conflicts (record_id, kind, field, value_a, value_b, source_a, source_b)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(c.recordId, c.kind, c.field, c.valueA, c.valueB, c.sourceA, c.sourceB);
}
