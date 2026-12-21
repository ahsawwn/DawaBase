import { Injectable, Logger } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { parse } from 'csv-parse/sync';
import { DosageForm, ImportBatchStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { publicRowError, RowValidationError } from './row-error';

export interface ImportRowError {
  row: number;
  name?: string;
  error: string;
}

export interface ImportRowWarning {
  row: number;
  name?: string;
  warning: string;
}

export type ImportRowStatus = 'create' | 'update' | 'skip' | 'skip-verified' | 'error';

export interface ImportRowResult {
  row: number;
  name?: string;
  status: ImportRowStatus;
  /** Field-level differences from the stored record, e.g. `pricePkr: 45 -> 50`. */
  changes?: string[];
  error?: string;
}

export interface ImportOptions {
  /** Any row error aborts the run and rolls back every change. */
  strict?: boolean;
  /** Human label stored on ImportBatch. */
  label?: string;
}

/** What an import would do. Produced without writing to the database. */
export interface ImportPlan {
  status: ImportBatchStatus;
  /** True when strict mode stopped at an error, so no row is changed. */
  aborted: boolean;
  recordsRead: number;
  recordsCreated: number;
  recordsUpdated: number;
  recordsSkipped: number;
  recordsVerified: number;
  errors: ImportRowError[];
  warnings: ImportRowWarning[];
  rows: ImportRowResult[];
}

export interface ImportSummary extends ImportPlan {
  batchId: number;
}

interface CsvRow {
  name?: string;
  generic?: string;
  manufacturer?: string;
  dosageForm?: string;
  strength?: string;
  category?: string;
  packSize?: string;
  pricePkr?: string;
  description?: string;
  sourceCode?: string;
  sourceRecordId?: string;
  sourceUrl?: string;
}

interface NumberedRow {
  line: number;
  row: CsvRow;
}

/** A medicine described by names rather than ids, so it can be compared
 * and simulated before its generic, manufacturer or category exists. */
interface MedicineState {
  generic: string;
  category: string | null;
  packSize: string | null;
  description: string | null;
  pricePkr: string | null;
  sourceCode: string | null;
  sourceUrl: string | null;
  sourceRecordId: string | null;
}

/** Provenance fields are undefined when the file has no such column, which
 * means "leave as is". An empty value is null, which means "clear". */
type ProvenanceField = 'sourceCode' | 'sourceUrl' | 'sourceRecordId';
type IncomingState = Omit<MedicineState, ProvenanceField> & {
  [F in ProvenanceField]: string | null | undefined;
};

interface ParsedRow {
  name: string;
  manufacturer: string;
  strength: string;
  dosageForm: DosageForm;
  /** Undefined when the file has no sourceCode column. */
  sourceId: number | null | undefined;
  state: IncomingState;
}

interface StoredMedicine {
  /** Null when a dry run has only planned to create it. */
  id: number | null;
  verified: boolean;
  state: MedicineState;
}

interface RowPlan {
  parsed: ParsedRow;
  status: Exclude<ImportRowStatus, 'error'>;
  existing: StoredMedicine | null;
  /** The record once this row is applied. */
  after: MedicineState;
  changes: string[];
  warning?: string;
}

type Db = Prisma.TransactionClient;

const DOSAGE_FORMS = new Set<string>(Object.values(DosageForm));

const STATE_FIELDS: Array<keyof MedicineState> = [
  'generic',
  'category',
  'packSize',
  'description',
  'pricePkr',
  'sourceCode',
  'sourceUrl',
  'sourceRecordId',
];

const PROVENANCE_FIELDS = new Set<keyof MedicineState>([
  'sourceCode',
  'sourceUrl',
  'sourceRecordId',
]);

const STRICT_TRANSACTION_TIMEOUT_MS = 10 * 60_000;

class StrictAbort extends Error {}

/** Undefined when the column is absent, null when the value is empty. */
function provenanceValue(value: string | undefined): string | null | undefined {
  return value === undefined ? undefined : value.trim() || null;
}

function keepIfAbsent(
  incoming: string | null | undefined,
  stored: string | null | undefined,
): string | null {
  return incoming === undefined ? (stored ?? null) : incoming;
}

function samePrice(a: string | null, b: string | null): boolean {
  if (a === null || b === null) return a === b;
  return Number(a) === Number(b);
}

/** Collects row outcomes for one import or dry run. */
class ImportRun {
  private readonly rows: ImportRowResult[] = [];
  private readonly errors: ImportRowError[] = [];
  private readonly warnings: ImportRowWarning[] = [];
  private readonly sourceIds = new Set<number | null>();
  private aborted = false;

  constructor(private readonly recordsRead: number) {}

  record(row: number, plan: RowPlan): void {
    const { name } = plan.parsed;
    this.sourceIds.add(plan.parsed.sourceId ?? null);
    this.rows.push({
      row,
      name,
      status: plan.status,
      ...(plan.changes.length > 0 ? { changes: plan.changes } : {}),
    });
    if (plan.warning) this.warnings.push({ row, name, warning: plan.warning });
  }

  fail(row: number, name: string | undefined, error: string): void {
    this.errors.push({ row, name, error });
    this.rows.push({ row, name, status: 'error', error });
  }

  abort(): void {
    this.aborted = true;
  }

  /** The batch's source, when every valid row came from the same one. */
  commonSourceId(): number | null {
    return this.sourceIds.size === 1 ? [...this.sourceIds][0] : null;
  }

  toPlan(): ImportPlan {
    const count = (status: ImportRowStatus) =>
      this.aborted ? 0 : this.rows.filter((r) => r.status === status).length;
    return {
      status: this.status(),
      aborted: this.aborted,
      recordsRead: this.recordsRead,
      recordsCreated: count('create'),
      recordsUpdated: count('update'),
      recordsSkipped: count('skip'),
      recordsVerified: count('skip-verified'),
      errors: this.errors,
      warnings: this.warnings,
      rows: this.rows,
    };
  }

  private status(): ImportBatchStatus {
    if (this.aborted || this.errors.length === this.recordsRead) return ImportBatchStatus.FAILED;
    return this.errors.length > 0 ? ImportBatchStatus.PARTIAL : ImportBatchStatus.SUCCEEDED;
  }
}

@Injectable()
export class ImportService {
  private readonly logger = new Logger(ImportService.name);

  constructor(private readonly prisma: PrismaService) {}

  /** Reports what importing the file would do. Only reads from the database. */
  async planFile(
    filePath: string,
    options: Pick<ImportOptions, 'strict'> = {},
  ): Promise<ImportPlan> {
    const rows = this.readRows(filePath);
    const run = new ImportRun(rows.length);
    try {
      await this.processRows(this.prisma, rows, run, { strict: options.strict, write: false });
    } catch (e) {
      if (!(e instanceof StrictAbort)) throw e;
      run.abort();
    }
    return run.toPlan();
  }

  async importFile(filePath: string, options: ImportOptions = {}): Promise<ImportSummary> {
    const rows = this.readRows(filePath);

    const batch = await this.prisma.importBatch.create({
      data: {
        filename: filePath,
        label: options.label,
        status: ImportBatchStatus.PENDING,
        recordsRead: rows.length,
      },
    });

    const run = new ImportRun(rows.length);
    if (options.strict) {
      try {
        await this.prisma.$transaction(
          (tx) => this.processRows(tx, rows, run, { strict: true, write: true }),
          { timeout: STRICT_TRANSACTION_TIMEOUT_MS },
        );
      } catch (e) {
        if (!(e instanceof StrictAbort)) throw e;
        run.abort();
      }
    } else {
      await this.processRows(this.prisma, rows, run, { strict: false, write: true });
    }

    const plan = run.toPlan();
    const log = [...plan.errors, ...plan.warnings];
    const updated = await this.prisma.importBatch.update({
      where: { id: batch.id },
      data: {
        sourceId: run.commonSourceId(),
        status: plan.status,
        completedAt: new Date(),
        recordsCreated: plan.recordsCreated,
        recordsUpdated: plan.recordsUpdated,
        recordsSkipped: plan.recordsSkipped,
        recordsVerified: plan.recordsVerified,
        errorLog: log.length > 0 ? (log as unknown as Prisma.InputJsonValue) : Prisma.JsonNull,
      },
    });

    return { batchId: updated.id, ...plan };
  }

  private readRows(filePath: string): NumberedRow[] {
    const parsed = parse(readFileSync(filePath, 'utf-8'), {
      bom: true,
      columns: true,
      comment: '#',
      comment_no_infix: true, // only whole-line comments; "#" is legal in URLs
      info: true,
      skip_empty_lines: true,
      trim: true,
    }) as unknown as Array<{ record: CsvRow; info: { lines: number } }>;
    return parsed.map(({ record, info }) => ({ line: info.lines, row: record }));
  }

  private async processRows(
    db: Db,
    rows: NumberedRow[],
    run: ImportRun,
    options: { strict?: boolean; write: boolean },
  ): Promise<void> {
    // Rows already handled in this run, so later duplicates see their effect
    // even when nothing is being written.
    const seen = new Map<string, StoredMedicine>();

    for (const { line, row } of rows) {
      try {
        const parsed = await this.parseRow(db, row);
        const key = JSON.stringify([
          parsed.name,
          parsed.manufacturer,
          parsed.strength,
          parsed.dosageForm,
        ]);
        const existing = seen.get(key) ?? (await this.findExisting(db, parsed));
        const plan = this.planRow(parsed, existing);
        const id = options.write ? await this.applyRow(db, plan) : (existing?.id ?? null);

        if (plan.status === 'create' || plan.status === 'update') {
          seen.set(key, { id, verified: false, state: plan.after });
        }
        run.record(line, plan);
      } catch (e) {
        if (!(e instanceof RowValidationError)) {
          // Full details go to the operator's console only, never the errorLog.
          this.logger.error(`Row ${line} failed`, e instanceof Error ? e.stack : String(e));
        }
        run.fail(line, row.name, publicRowError(e, line));
        if (options.strict) throw new StrictAbort();
      }
    }
  }

  private async parseRow(db: Db, row: CsvRow): Promise<ParsedRow> {
    const name = row.name?.trim();
    const generic = row.generic?.trim();
    const manufacturer = row.manufacturer?.trim();
    const dosageFormRaw = row.dosageForm?.trim();
    const strength = row.strength?.trim();

    if (!name) throw new RowValidationError('name is required');
    if (!generic) throw new RowValidationError('generic is required');
    if (!manufacturer) throw new RowValidationError('manufacturer is required');
    if (!strength) throw new RowValidationError('strength is required');
    if (!dosageFormRaw) throw new RowValidationError('dosageForm is required');

    const dosageForm = dosageFormRaw.toUpperCase() as DosageForm;
    if (!DOSAGE_FORMS.has(dosageForm)) {
      throw new RowValidationError(`invalid dosageForm: ${row.dosageForm}`);
    }

    const sourceUrl = provenanceValue(row.sourceUrl);
    if (sourceUrl && !sourceUrl.startsWith('https://')) {
      throw new RowValidationError(`sourceUrl must start with https://: ${sourceUrl}`);
    }

    const sourceCode = provenanceValue(row.sourceCode);
    let sourceId: number | null | undefined = sourceCode === undefined ? undefined : null;
    if (sourceCode) {
      const source = await db.dataSource.findUnique({ where: { code: sourceCode } });
      if (!source) {
        throw new RowValidationError(`unknown sourceCode: ${sourceCode}`);
      }
      sourceId = source.id;
    }

    const pricePkr = row.pricePkr?.trim() || null;
    if (pricePkr && Number.isNaN(Number(pricePkr))) {
      throw new RowValidationError(`invalid pricePkr: ${pricePkr}`);
    }

    return {
      name,
      manufacturer,
      strength,
      dosageForm,
      sourceId,
      state: {
        generic,
        category: row.category?.trim() || null,
        packSize: row.packSize?.trim() || null,
        description: row.description?.trim() || null,
        pricePkr,
        sourceCode,
        sourceUrl,
        sourceRecordId: provenanceValue(row.sourceRecordId),
      },
    };
  }

  private async findExisting(db: Db, parsed: ParsedRow): Promise<StoredMedicine | null> {
    const medicine = await db.medicine.findFirst({
      where: {
        name: parsed.name,
        strength: parsed.strength,
        dosageForm: parsed.dosageForm,
        manufacturer: { name: parsed.manufacturer },
      },
      include: { generic: true, category: true, source: true },
    });
    if (!medicine) return null;
    return {
      id: medicine.id,
      verified: medicine.verified,
      state: {
        generic: medicine.generic.name,
        category: medicine.category?.name ?? null,
        packSize: medicine.packSize,
        description: medicine.description,
        pricePkr: medicine.pricePkr?.toString() ?? null,
        sourceCode: medicine.source?.code ?? null,
        sourceUrl: medicine.sourceUrl,
        sourceRecordId: medicine.sourceRecordId,
      },
    };
  }

  private planRow(parsed: ParsedRow, existing: StoredMedicine | null): RowPlan {
    const before = existing?.state;
    const after: MedicineState = {
      ...parsed.state,
      sourceCode: keepIfAbsent(parsed.state.sourceCode, before?.sourceCode),
      sourceUrl: keepIfAbsent(parsed.state.sourceUrl, before?.sourceUrl),
      sourceRecordId: keepIfAbsent(parsed.state.sourceRecordId, before?.sourceRecordId),
    };
    if (!existing || !before) return { parsed, existing, after, status: 'create', changes: [] };

    const changedFields = STATE_FIELDS.filter((field) =>
      field === 'pricePkr'
        ? !samePrice(before.pricePkr, after.pricePkr)
        : before[field] !== after[field],
    );
    const changes = changedFields.map(
      (field) => `${field}: ${before[field] ?? '(empty)'} -> ${after[field] ?? '(empty)'}`,
    );
    const status = existing.verified ? 'skip-verified' : changes.length > 0 ? 'update' : 'skip';

    const disputed = changedFields.filter((field) => !PROVENANCE_FIELDS.has(field));
    const sourcesDiffer =
      before.sourceCode !== null &&
      after.sourceCode !== null &&
      before.sourceCode !== after.sourceCode;
    const warning =
      sourcesDiffer && disputed.length > 0
        ? `source ${after.sourceCode} disagrees with ${before.sourceCode} on ${disputed.join(', ')}; ` +
          (existing.verified ? 'kept the verified record' : 'the newer import won')
        : undefined;

    return { parsed, existing, after, status, changes, warning };
  }

  private async applyRow(db: Db, plan: RowPlan): Promise<number | null> {
    const { parsed, existing, after: state } = plan;
    if (plan.status !== 'create' && plan.status !== 'update') return existing?.id ?? null;

    const generic = await db.generic.upsert({
      where: { name: state.generic },
      update: {},
      create: { name: state.generic },
    });
    const category = state.category
      ? await db.category.upsert({
          where: { name: state.category },
          update: {},
          create: { name: state.category },
        })
      : null;

    const data = {
      genericId: generic.id,
      categoryId: category?.id ?? null,
      packSize: state.packSize,
      description: state.description,
      pricePkr: state.pricePkr,
      sourceId: parsed.sourceId, // undefined leaves it unchanged
      sourceUrl: state.sourceUrl,
      sourceRecordId: state.sourceRecordId,
      lastSyncedAt: new Date(),
    };

    if (existing?.id != null) {
      await db.medicine.update({ where: { id: existing.id }, data });
      return existing.id;
    }

    const manufacturer = await db.manufacturer.upsert({
      where: { name: parsed.manufacturer },
      update: {},
      create: { name: parsed.manufacturer },
    });
    const created = await db.medicine.create({
      data: {
        ...data,
        name: parsed.name,
        manufacturerId: manufacturer.id,
        dosageForm: parsed.dosageForm,
        strength: parsed.strength,
      },
    });
    return created.id;
  }
}
