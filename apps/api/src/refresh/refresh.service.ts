// Runs a source adapter end to end (ADR-0008): fetch, health check, parse,
// match against what is stored, write a CSV, import it with ImportService.
//
// Refresh is update-only: it never creates medicines. Records the source
// lists but the database doesn't are reported as "new on source"; stored
// medicines the source no longer lists are reported as "missing from source".
// A curator decides what to do with both.
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ImportBatchStatus, Prisma } from '@prisma/client';
import { CsvRecord, toCsv } from '../adapters/csv';
import { HealthResult, MedicineRecord, SkippedEntry, SourceAdapter, SourceStructureError } from '../adapters/types';
import { ImportPlan, ImportService } from '../import/import.service';
import { PrismaService } from '../prisma/prisma.service';

export interface RefreshOptions {
  dryRun?: boolean;
  /** Where the CSV goes. Default: REFRESH_OUT_DIR, else the OS temp folder. */
  outDir?: string;
  now?: Date;
}

export interface RefreshResult {
  sourceCode: string;
  /** The import's status, DRY_RUN for a dry run, or FAILED when the source couldn't be read. */
  status: ImportBatchStatus | 'DRY_RUN';
  health?: HealthResult;
  productsListed: number;
  pagesFetched: number;
  recordsParsed: number;
  skipped: SkippedEntry[];
  matched: number;
  newOnSource: string[];
  missingFromSource: string[];
  csvPath?: string;
  plan?: ImportPlan;
  batchId?: number;
  /** Unchanged medicines whose lastSyncedAt was set to now. */
  touched: number;
  error?: string;
}

const storedInclude = { generic: true, category: true, manufacturer: true } satisfies Prisma.MedicineInclude;
type Stored = Prisma.MedicineGetPayload<{ include: typeof storedInclude }>;

/** Salt and hydrate words a curator may drop when reusing an existing generic. */
const SALT_SUFFIX =
  /^(?:\s+(?:sodium|potassium|calcium|magnesium|hcl|hydrochloride|dihydrochloride|hydrobromide|monohydrate|dihydrate|trihydrate|hemihydrate|anhydrous|besylate|besilate|maleate|mesylate|fumarate|tartrate|succinate|citrate|sulphate|sulfate|phosphate|acetate|oxalate))+$/i;

const keyOf = (r: { name: string; manufacturer: string; strength: string; dosageForm: string }) =>
  JSON.stringify([r.name, r.manufacturer, r.strength, r.dosageForm]);
const describeRow = (r: { name: string; strength: string; dosageForm: string }) =>
  `${r.name} ${r.strength} ${r.dosageForm.toLowerCase()}`;

/**
 * The generic to write for a matched medicine. The stored name wins when the
 * source names the same ingredient: same text ignoring case, the stored name
 * plus a salt word (`Montelukast sodium` -> `Montelukast`), or a curated alias.
 */
export function reconcileGeneric(source: string | undefined, stored: string, aliases: Readonly<Record<string, string>> = {}): string {
  if (!source) return stored;
  if (source.toLowerCase() === stored.toLowerCase()) return stored;
  if (aliases[source] === stored) return stored;
  if (source.toLowerCase().startsWith(stored.toLowerCase()) && SALT_SUFFIX.test(source.slice(stored.length))) return stored;
  return source;
}

class RefreshFailure extends Error {}

export class RefreshService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly importService: ImportService,
  ) {}

  /** Fetches the index pages and runs the health check. Never throws. */
  async health(adapter: SourceAdapter): Promise<HealthResult> {
    try {
      return adapter.healthCheck(await adapter.fetchIndex());
    } catch (e) {
      return { ok: false, message: e instanceof Error ? e.message : String(e), productCount: 0 };
    }
  }

  async refresh(adapter: SourceAdapter, options: RefreshOptions = {}): Promise<RefreshResult> {
    const now = options.now ?? new Date();
    const result: RefreshResult = {
      sourceCode: adapter.sourceCode,
      status: ImportBatchStatus.FAILED,
      productsListed: 0,
      pagesFetched: 0,
      recordsParsed: 0,
      skipped: [],
      matched: 0,
      newOnSource: [],
      missingFromSource: [],
      touched: 0,
    };

    const source = await this.prisma.dataSource.findUnique({ where: { code: adapter.sourceCode } });
    if (!source) {
      result.error = `no DataSource with code ${adapter.sourceCode}; run pnpm --filter api run seed:sources`;
      return result;
    }
    const label = `refresh-${adapter.sourceCode}-${now.toISOString().slice(0, 10)}`;

    try {
      const stored = await this.prisma.medicine.findMany({
        where: { sourceId: source.id },
        include: storedInclude,
        orderBy: { id: 'asc' },
      });

      const index = await adapter.fetchIndex();
      result.pagesFetched += index.length;
      result.health = adapter.healthCheck(index);
      if (!result.health.ok) throw new RefreshFailure(`health check failed: ${result.health.message}`);

      const refs = adapter.listProducts(index);
      result.productsListed = refs.length;

      let details: Awaited<ReturnType<NonNullable<SourceAdapter['fetchDetails']>>> = [];
      if (adapter.fetchDetails) {
        // Update-only: fetch the pages behind stored medicines, and report the rest.
        const knownUrls = new Set(stored.map((m) => m.sourceUrl).filter((u): u is string => !!u));
        const wanted = refs.filter((r) => knownUrls.has(r.url));
        const listed = new Set(refs.map((r) => r.url));
        result.newOnSource.push(...refs.filter((r) => !knownUrls.has(r.url)).map((r) => r.name));
        for (const m of stored) {
          if (m.sourceUrl && !listed.has(m.sourceUrl)) result.missingFromSource.push(describeRow(m));
        }
        details = await adapter.fetchDetails(wanted);
        result.pagesFetched += details.length;
      }

      const parsed = adapter.parse(index, details);
      result.recordsParsed = parsed.records.length;
      result.skipped = parsed.skipped;
      if (parsed.records.length === 0) throw new RefreshFailure('0 records parsed; the parser or the source has changed');

      const byKey = new Map(stored.map((m) => [keyOf({ ...m, manufacturer: m.manufacturer.name }), m]));
      const rows: Array<{ csv: CsvRecord; medicineId: number }> = [];
      const seen = new Set<string>();
      for (const record of parsed.records) {
        const key = keyOf(record);
        if (seen.has(key)) continue;
        seen.add(key);
        const match = byKey.get(key);
        if (!match) {
          if (!adapter.fetchDetails) result.newOnSource.push(describeRow(record));
          else result.newOnSource.push(`${describeRow(record)} (on a known page)`);
          continue;
        }
        rows.push({ csv: this.reconcile(adapter, record, match, source.code), medicineId: match.id });
      }
      const matchedIds = new Set(rows.map((r) => r.medicineId));
      for (const m of stored) {
        const alreadyMissing = m.sourceUrl && result.missingFromSource.includes(describeRow(m));
        if (!matchedIds.has(m.id) && !alreadyMissing) result.missingFromSource.push(describeRow(m));
      }
      result.matched = rows.length;
      if (rows.length === 0) throw new RefreshFailure('no parsed record matches a stored medicine');

      const comments = [
        `Generated by data:refresh (${adapter.label}) on ${now.toISOString()}. Update-only: matched rows only.`,
        `Fetched: ${adapter.indexUrls.join(', ')}${details.length ? ` and ${details.length} product pages` : ''}.`,
        `Columns not provided by the source (category, description, ...) are copied from the stored record.`,
      ];
      const csvPath = join(
        options.outDir ?? process.env.REFRESH_OUT_DIR ?? tmpdir(),
        `dawabase-refresh-${adapter.sourceCode}-${now.toISOString().replace(/[:.]/g, '-')}.csv`,
      );
      writeFileSync(csvPath, toCsv(rows.map((r) => r.csv), comments));
      result.csvPath = csvPath;

      if (options.dryRun) {
        result.plan = await this.importService.planFile(csvPath);
        result.status = 'DRY_RUN';
        return result;
      }

      const summary = await this.importService.importFile(csvPath, { label });
      result.plan = summary;
      result.batchId = summary.batchId;
      result.status = summary.status;

      // The import sets lastSyncedAt only on rows it changed. Unchanged rows were
      // confirmed by the source too, so mark them synced (verified ones included,
      // when the source agrees with them).
      const firstDataLine = comments.length + 2;
      const confirmed = summary.rows
        .filter((r) => r.status === 'skip' || (r.status === 'skip-verified' && (r.changes ?? []).length === 0))
        .map((r) => rows[r.row - firstDataLine]?.medicineId)
        .filter((id): id is number => id !== undefined);
      if (confirmed.length > 0) {
        const touched = await this.prisma.medicine.updateMany({
          where: { id: { in: confirmed } },
          data: { lastSyncedAt: now },
        });
        result.touched = touched.count;
      }
      return result;
    } catch (e) {
      if (!(e instanceof RefreshFailure || e instanceof SourceStructureError || (e instanceof Error && e.name === 'SourceFetchError'))) {
        throw e;
      }
      result.error = e.message;
      if (!options.dryRun) result.batchId = await this.recordFailure(source.id, adapter, label, e.message, now);
      return result;
    }
  }

  private reconcile(adapter: SourceAdapter, record: MedicineRecord, stored: Stored, sourceCode: string): CsvRecord {
    const sourced = new Set(adapter.sourcedFields);
    const pick = <K extends 'packSize' | 'pricePkr' | 'sourceRecordId' | 'sourceUrl'>(field: K, storedValue: string | null) =>
      sourced.has(field) ? record[field] : (storedValue ?? undefined);

    return {
      name: stored.name,
      generic: sourced.has('generic')
        ? reconcileGeneric(record.generic, stored.generic.name, adapter.genericAliases)
        : stored.generic.name,
      manufacturer: stored.manufacturer.name,
      category: stored.category?.name,
      dosageForm: stored.dosageForm,
      strength: stored.strength,
      packSize: pick('packSize', stored.packSize),
      pricePkr: pick('pricePkr', stored.pricePkr?.toString() ?? null),
      description: stored.description ?? undefined,
      sourceCode,
      sourceRecordId: pick('sourceRecordId', stored.sourceRecordId),
      sourceUrl: pick('sourceUrl', stored.sourceUrl),
    };
  }

  /** A failed refresh is still an ImportBatch, so /v1/sources can report it. */
  private async recordFailure(sourceId: number, adapter: SourceAdapter, label: string, message: string, now: Date): Promise<number> {
    const batch = await this.prisma.importBatch.create({
      data: {
        sourceId,
        filename: adapter.indexUrls[0] ?? adapter.sourceCode,
        label,
        status: ImportBatchStatus.FAILED,
        startedAt: now,
        completedAt: new Date(),
        errorLog: [{ row: 0, error: `refresh: ${message}` }],
      },
    });
    return batch.id;
  }
}
