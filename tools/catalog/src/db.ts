import fs from 'node:fs';
import path from 'node:path';
import { Client } from 'pg';
import { REPO_ROOT } from './paths';

/**
 * Read-only access to the DawaBase Postgres database: the catalog tools read
 * existing generics, manufacturers, medicines and import batches from it.
 * They never write to it; medicines arrive only through data:import.
 *
 * DATABASE_URL comes from the environment, else from apps/api/.env. The URL
 * is never printed.
 */
export function databaseUrl(): string {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const envFile = path.join(REPO_ROOT, 'apps', 'api', '.env');
  if (fs.existsSync(envFile)) {
    const line = fs
      .readFileSync(envFile, 'utf8')
      .split(/\r?\n/)
      .find((l) => /^DATABASE_URL=/.test(l));
    if (line) return line.replace(/^DATABASE_URL=/, '').replace(/^"|"\s*$/g, '');
  }
  throw new Error('DATABASE_URL is not set and apps/api/.env has none');
}

/** Host and database name only, for log lines. */
export function describeDatabase(url: string): string {
  try {
    const u = new URL(url);
    return `${u.hostname}${u.port ? `:${u.port}` : ''}${u.pathname}`;
  } catch {
    return '(unparseable DATABASE_URL)';
  }
}

export async function withDb<T>(fn: (db: Client) => Promise<T>): Promise<T> {
  // Prisma's ?schema= parameter means nothing to pg.
  const url = databaseUrl().replace(/([?&])schema=[^&]*&?/, '$1').replace(/[?&]$/, '');
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    await client.query('SET default_transaction_read_only = on');
    return await fn(client);
  } finally {
    await client.end();
  }
}

export interface ExistingMedicine {
  id: number;
  name: string;
  manufacturer: string;
  strength: string;
  dosageForm: string;
}

export interface DawabaseSnapshot {
  generics: string[];
  manufacturers: string[];
  medicines: ExistingMedicine[];
}

export async function readSnapshot(db: Client): Promise<DawabaseSnapshot> {
  const generics = await db.query<{ name: string }>('SELECT name FROM "Generic" ORDER BY name');
  const manufacturers = await db.query<{ name: string }>('SELECT name FROM "Manufacturer" ORDER BY name');
  const medicines = await db.query<ExistingMedicine>(
    `SELECT m.id, m.name, f.name AS manufacturer, m.strength, m."dosageForm"::text AS "dosageForm"
       FROM "Medicine" m JOIN "Manufacturer" f ON f.id = m."manufacturerId"`,
  );
  return {
    generics: generics.rows.map((r) => r.name),
    manufacturers: manufacturers.rows.map((r) => r.name),
    medicines: medicines.rows,
  };
}

export interface GenericRow {
  id: number;
  name: string;
}

/** DawaBase generics with their ids (pharmacy text is stored per generic). */
export async function readGenerics(db: Client): Promise<GenericRow[]> {
  const r = await db.query<GenericRow>('SELECT id, name FROM "Generic" ORDER BY id');
  return r.rows;
}

/** DRAP registration number → Medicine id, for medicines imported from DRAP. */
export async function readDrapMedicineIds(db: Client): Promise<Map<string, number>> {
  const r = await db.query<{ id: number; reg: string }>(
    `SELECT m.id, m."sourceRecordId" AS reg FROM "Medicine" m
       JOIN "DataSource" s ON s.id = m."sourceId"
      WHERE s.code = 'drap' AND m."sourceRecordId" IS NOT NULL`,
  );
  return new Map(r.rows.map((row) => [row.reg, row.id]));
}

/** How many medicines each generic has. */
export async function readMedicineCountsByGeneric(db: Client): Promise<Map<number, number>> {
  const r = await db.query<{ genericId: number; n: string }>(
    'SELECT "genericId", COUNT(*)::text AS n FROM "Medicine" GROUP BY "genericId"',
  );
  return new Map(r.rows.map((row) => [row.genericId, Number(row.n)]));
}
