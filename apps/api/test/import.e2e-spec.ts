// Prerequisite: `pnpm --filter api exec prisma db seed` has been run
// against the dev DB. These tests create and clean up their own
// "E2E Test *" fixtures — they never touch the Phase 1 seed medicines
// or the Phase 3 demo dataset, so they're safe to run alongside
// app.e2e-spec.ts against the same database.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Prisma } from '@prisma/client';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { ImportService } from '../src/import/import.service';
import { publicRowError } from '../src/import/row-error';

const MANUFACTURER = 'E2E Test Manufacturer';
const GENERIC = 'E2E Test Generic';
const SOURCE_CODE = 'e2e-test-source';
const OTHER_SOURCE_CODE = 'e2e-test-source-2';
const HEADER = 'name,generic,manufacturer,dosageForm,strength,pricePkr,sourceCode';
const API_ROOT = join(__dirname, '..');

jest.setTimeout(30_000); // several tests spawn the CLI

describe('Import pipeline (e2e)', () => {
  let prisma: PrismaService;
  let importService: ImportService;
  let tmpDir: string;

  function writeCsv(name: string, content: string): string {
    const filePath = join(tmpDir, name);
    writeFileSync(filePath, content, 'utf-8');
    return filePath;
  }

  /** Runs the real CLI, as `pnpm --filter api run data:import` does. */
  function runCli(...args: string[]) {
    const result = spawnSync(
      process.execPath,
      [require.resolve('tsx/cli'), 'scripts/import.ts', ...args],
      { cwd: API_ROOT, encoding: 'utf-8' },
    );
    return { code: result.status, stdout: result.stdout, stderr: result.stderr };
  }

  function row(name: string, price: string, source = SOURCE_CODE): string {
    return `${name},${GENERIC},${MANUFACTURER},TABLET,1 mg,${price},${source}`;
  }

  /** Batches from this run. Matches on the directory name, because the
   * backslashes in a full Windows path act as escapes in a LIKE filter. */
  function ownBatches() {
    return { filename: { contains: basename(tmpDir) } };
  }

  function countOwnBatches(): Promise<number> {
    return prisma.importBatch.count({ where: ownBatches() });
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    prisma = moduleRef.get(PrismaService);
    importService = moduleRef.get(ImportService);

    tmpDir = mkdtempSync(join(tmpdir(), 'dawabase-import-e2e-'));

    await prisma.dataSource.upsert({
      where: { code: SOURCE_CODE },
      update: {},
      create: { code: SOURCE_CODE, name: 'E2E Test Source', isTrusted: true },
    });
    await prisma.dataSource.upsert({
      where: { code: OTHER_SOURCE_CODE },
      update: {},
      create: { code: OTHER_SOURCE_CODE, name: 'E2E Test Source 2', isTrusted: true },
    });
  });

  afterAll(async () => {
    const manufacturer = await prisma.manufacturer.findUnique({ where: { name: MANUFACTURER } });
    if (manufacturer) {
      await prisma.medicine.deleteMany({ where: { manufacturerId: manufacturer.id } });
      await prisma.manufacturer.delete({ where: { id: manufacturer.id } });
    }
    await prisma.generic.deleteMany({ where: { name: GENERIC } });
    await prisma.importBatch.deleteMany({ where: ownBatches() });
    await prisma.dataSource.deleteMany({
      where: { code: { in: [SOURCE_CODE, OTHER_SOURCE_CODE] } },
    });
    rmSync(tmpDir, { recursive: true, force: true });
    await prisma.$disconnect();
  });

  it('imports a CSV with 5 new rows: 5 created, batch SUCCEEDED', async () => {
    const csv = writeCsv(
      'batch1.csv',
      [
        'name,generic,manufacturer,dosageForm,strength,pricePkr,sourceCode',
        `E2E Alpha,${GENERIC},${MANUFACTURER},TABLET,10 mg,100.00,${SOURCE_CODE}`,
        `E2E Beta,${GENERIC},${MANUFACTURER},CAPSULE,20 mg,200.00,${SOURCE_CODE}`,
        `E2E Gamma,${GENERIC},${MANUFACTURER},SYRUP,30 mg,300.00,${SOURCE_CODE}`,
        `E2E Delta,${GENERIC},${MANUFACTURER},TABLET,40 mg,400.00,${SOURCE_CODE}`,
        `E2E Epsilon,${GENERIC},${MANUFACTURER},TABLET,50 mg,500.00,${SOURCE_CODE}`,
      ].join('\n'),
    );

    const result = await importService.importFile(csv);

    expect(result.recordsCreated).toBe(5);
    expect(result.recordsUpdated).toBe(0);
    expect(result.recordsSkipped).toBe(0);
    expect(result.recordsVerified).toBe(0);
    expect(result.errors).toHaveLength(0);
    expect(result.status).toBe('SUCCEEDED');

    const batch = await prisma.importBatch.findUnique({ where: { id: result.batchId } });
    expect(batch).toMatchObject({
      status: 'SUCCEEDED',
      recordsRead: 5,
      recordsCreated: 5,
      recordsUpdated: 0,
      recordsSkipped: 0,
    });
  });

  it('re-imports the same CSV: 5 skipped, no duplicate rows', async () => {
    const csv = writeCsv(
      'batch1.csv',
      [
        'name,generic,manufacturer,dosageForm,strength,pricePkr,sourceCode',
        `E2E Alpha,${GENERIC},${MANUFACTURER},TABLET,10 mg,100.00,${SOURCE_CODE}`,
        `E2E Beta,${GENERIC},${MANUFACTURER},CAPSULE,20 mg,200.00,${SOURCE_CODE}`,
        `E2E Gamma,${GENERIC},${MANUFACTURER},SYRUP,30 mg,300.00,${SOURCE_CODE}`,
        `E2E Delta,${GENERIC},${MANUFACTURER},TABLET,40 mg,400.00,${SOURCE_CODE}`,
        `E2E Epsilon,${GENERIC},${MANUFACTURER},TABLET,50 mg,500.00,${SOURCE_CODE}`,
      ].join('\n'),
    );

    const result = await importService.importFile(csv);

    expect(result.recordsCreated).toBe(0);
    expect(result.recordsUpdated).toBe(0);
    expect(result.recordsSkipped).toBe(5);
    expect(result.status).toBe('SUCCEEDED');

    const manufacturer = await prisma.manufacturer.findUnique({ where: { name: MANUFACTURER } });
    const count = await prisma.medicine.count({ where: { manufacturerId: manufacturer!.id } });
    expect(count).toBe(5);
  });

  it('imports a CSV with 1 modified price: 1 updated, 4 skipped', async () => {
    const csv = writeCsv(
      'batch1-modified.csv',
      [
        'name,generic,manufacturer,dosageForm,strength,pricePkr,sourceCode',
        `E2E Alpha,${GENERIC},${MANUFACTURER},TABLET,10 mg,150.00,${SOURCE_CODE}`,
        `E2E Beta,${GENERIC},${MANUFACTURER},CAPSULE,20 mg,200.00,${SOURCE_CODE}`,
        `E2E Gamma,${GENERIC},${MANUFACTURER},SYRUP,30 mg,300.00,${SOURCE_CODE}`,
        `E2E Delta,${GENERIC},${MANUFACTURER},TABLET,40 mg,400.00,${SOURCE_CODE}`,
        `E2E Epsilon,${GENERIC},${MANUFACTURER},TABLET,50 mg,500.00,${SOURCE_CODE}`,
      ].join('\n'),
    );

    const result = await importService.importFile(csv);

    expect(result.recordsCreated).toBe(0);
    expect(result.recordsUpdated).toBe(1);
    expect(result.recordsSkipped).toBe(4);
    expect(result.status).toBe('SUCCEEDED');

    const alpha = await prisma.medicine.findFirst({ where: { name: 'E2E Alpha' } });
    expect(Number(alpha!.pricePkr)).toBe(150);
  });

  it('a row with invalid dosageForm errors; others succeed; batch PARTIAL', async () => {
    const csv = writeCsv(
      'batch-invalid-dosage.csv',
      [
        'name,generic,manufacturer,dosageForm,strength,pricePkr,sourceCode',
        `E2E Zeta,${GENERIC},${MANUFACTURER},TABLET,60 mg,600.00,${SOURCE_CODE}`,
        `E2E Eta,${GENERIC},${MANUFACTURER},NOT_A_FORM,70 mg,700.00,${SOURCE_CODE}`,
        `E2E Theta,${GENERIC},${MANUFACTURER},TABLET,80 mg,800.00,${SOURCE_CODE}`,
      ].join('\n'),
    );

    const result = await importService.importFile(csv);

    expect(result.recordsCreated).toBe(2);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatchObject({ name: 'E2E Eta' });
    expect(result.errors[0].error).toMatch(/dosageForm/);
    expect(result.status).toBe('PARTIAL');

    const batch = await prisma.importBatch.findUnique({ where: { id: result.batchId } });
    expect(batch?.status).toBe('PARTIAL');
    expect(batch?.errorLog).toBeTruthy();
    const errorLog = batch!.errorLog as unknown as Array<{ name?: string }>;
    expect(errorLog.some((e) => e.name === 'E2E Eta')).toBe(true);
  });

  it('a verified record is never overwritten by re-import (SKIP_VERIFIED)', async () => {
    const alpha = await prisma.medicine.findFirst({ where: { name: 'E2E Alpha' } });
    await prisma.medicine.update({
      where: { id: alpha!.id },
      data: { verified: true, verifiedAt: new Date(), verifiedBy: 'e2e-test' },
    });

    const csv = writeCsv(
      'batch1-try-overwrite-verified.csv',
      [
        'name,generic,manufacturer,dosageForm,strength,pricePkr,sourceCode',
        `E2E Alpha,${GENERIC},${MANUFACTURER},TABLET,10 mg,999.00,${SOURCE_CODE}`,
      ].join('\n'),
    );

    const result = await importService.importFile(csv);

    expect(result.recordsVerified).toBe(1);
    expect(result.recordsUpdated).toBe(0);
    expect(result.status).toBe('SUCCEEDED');

    const unchanged = await prisma.medicine.findUnique({ where: { id: alpha!.id } });
    expect(Number(unchanged!.pricePkr)).toBe(150);
    expect(unchanged!.verified).toBe(true);
  });

  it('a row with an unknown sourceCode errors; batch PARTIAL', async () => {
    const csv = writeCsv(
      'batch-unknown-source.csv',
      [
        'name,generic,manufacturer,dosageForm,strength,pricePkr,sourceCode',
        `E2E Iota,${GENERIC},${MANUFACTURER},TABLET,90 mg,900.00,e2e-nonexistent-source`,
        `E2E Kappa,${GENERIC},${MANUFACTURER},TABLET,100 mg,1000.00,${SOURCE_CODE}`,
      ].join('\n'),
    );

    const result = await importService.importFile(csv);

    expect(result.recordsCreated).toBe(1);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatchObject({ name: 'E2E Iota' });
    expect(result.errors[0].error).toMatch(/sourceCode/);
    expect(result.status).toBe('PARTIAL');
  });

  it('--dry-run prints the plan and writes nothing, not even an ImportBatch', async () => {
    const csv = writeCsv(
      'dry-run.csv',
      [HEADER, row('E2E Dry', '10.00'), row('E2E Dry Bad', 'abc')].join('\n'),
    );
    const batchesBefore = await countOwnBatches();
    expect(batchesBefore).toBeGreaterThan(0); // the filter does match this run

    const { code, stdout } = runCli(csv, '--dry-run');

    expect(code).toBe(0);
    expect(stdout).toContain(
      'Dry run: 1 created, 0 updated, 0 skipped, 0 skipped_verified, 1 errors',
    );
    expect(stdout).toContain('row 3 (E2E Dry Bad): invalid pricePkr: abc');
    expect(stdout).toContain('Nothing was written');
    expect(await countOwnBatches()).toBe(batchesBefore);
    expect(await prisma.medicine.count({ where: { name: { startsWith: 'E2E Dry' } } })).toBe(0);
  });

  it('--dry-run --diff predicts exactly what the real import then does', async () => {
    await importService.importFile(
      writeCsv(
        'diff-setup.csv',
        [HEADER, row('E2E Diff A', '10'), row('E2E Diff B', '20'), row('E2E Diff C', '30')].join('\n'),
      ),
    );
    await prisma.medicine.updateMany({ where: { name: 'E2E Diff C' }, data: { verified: true } });

    const csv = writeCsv(
      'diff.csv',
      [
        HEADER,
        row('E2E Diff A', '10'),
        row('E2E Diff B', '25'),
        row('E2E Diff C', '99'),
        row('E2E Diff D', '40'),
        row('E2E Diff D', '40'), // duplicate within the file
        row('E2E Diff D', '45'), // conflicting duplicate
        row('E2E Diff E', 'abc'),
      ].join('\n'),
    );
    const rowLines = (out: string) => out.split(/\r?\n/).filter((l) => /^  row \d+ /.test(l));

    const dry = rowLines(runCli(csv, '--dry-run', '--diff').stdout);
    const real = rowLines(runCli(csv, '--diff').stdout);

    expect(dry.map((l) => l.trim().split(/\s+/)[2])).toEqual([
      'skip',
      'update',
      'skip-verified',
      'create',
      'skip',
      'update',
      'error',
    ]);
    expect(dry[1]).toContain('pricePkr: 20 -> 25');
    expect(real).toEqual(dry);

    const stored = await prisma.medicine.findMany({
      where: { name: { startsWith: 'E2E Diff' } },
      orderBy: { name: 'asc' },
    });
    expect(stored.map((m) => [m.name, Number(m.pricePkr)])).toEqual([
      ['E2E Diff A', 10],
      ['E2E Diff B', 25],
      ['E2E Diff C', 30],
      ['E2E Diff D', 45],
    ]);
  });

  it('--strict rolls back the whole batch on the first error', async () => {
    const setup = writeCsv('strict-setup.csv', [HEADER, row('E2E Keep', '10')].join('\n'));
    await importService.importFile(setup);

    const newGeneric = `${GENERIC} Strict`;
    const csv = writeCsv(
      'strict.csv',
      [
        HEADER,
        row('E2E Keep', '777'),
        `E2E Strict New,${newGeneric},${MANUFACTURER},TABLET,1 mg,10,${SOURCE_CODE}`,
        row('E2E Strict Bad', 'abc'),
        row('E2E Strict Later', '10'),
      ].join('\n'),
    );

    const { code, stdout } = runCli(csv, '--strict');

    expect(code).toBe(1);
    expect(stdout).toContain('0 rows changed');
    expect(await prisma.medicine.count({ where: { name: { startsWith: 'E2E Strict' } } })).toBe(0);
    expect(await prisma.generic.count({ where: { name: newGeneric } })).toBe(0);
    const kept = await prisma.medicine.findFirst({ where: { name: 'E2E Keep' } });
    expect(Number(kept!.pricePkr)).toBe(10);

    // The failed attempt itself stays in the audit log.
    const batch = await prisma.importBatch.findFirst({ where: { filename: csv } });
    expect(batch).toMatchObject({
      status: 'FAILED',
      recordsRead: 4,
      recordsCreated: 0,
      recordsUpdated: 0,
      errorLog: [{ row: 4, name: 'E2E Strict Bad', error: 'invalid pricePkr: abc' }],
    });
  });

  it('--strict commits when every row is valid', async () => {
    const csv = writeCsv('strict-ok.csv', [HEADER, row('E2E Valid', '10')].join('\n'));
    const result = await importService.importFile(csv, { strict: true });
    expect(result).toMatchObject({ status: 'SUCCEEDED', aborted: false, recordsCreated: 1 });
    expect(await prisma.medicine.count({ where: { name: 'E2E Valid' } })).toBe(1);
  });

  it('--batch-name persists to ImportBatch.label; a plain import has none', async () => {
    const csv = writeCsv('label.csv', [HEADER, row('E2E Label', '10')].join('\n'));
    expect(runCli(csv, '--batch-name', 'e2e label').code).toBe(0);
    expect(runCli(csv).code).toBe(0);

    const batches = await prisma.importBatch.findMany({
      where: { filename: csv },
      orderBy: { id: 'asc' },
    });
    expect(batches.map((b) => b.label)).toEqual(['e2e label', null]);
  });

  it('rejects an unknown flag without importing', async () => {
    const csv = writeCsv('typo.csv', [HEADER, row('E2E Typo', '10')].join('\n'));
    const { code, stderr } = runCli(csv, '--dryrun');
    expect(code).toBe(1);
    expect(stderr).toContain('--dryrun');
    expect(await prisma.medicine.count({ where: { name: 'E2E Typo' } })).toBe(0);
  });

  it('accepts a BOM and comment lines, keeps "#" in URLs, reports file line numbers', async () => {
    const csv = writeCsv(
      'comments.csv',
      [
        '\ufeff# Source: "somewhere", accessed today',
        '# second comment',
        `${HEADER},sourceUrl`,
        `${row('E2E Comment', '10')},https://example.com/p#tab`,
        `${row('E2E Comment Bad', 'abc')},`,
      ].join('\n'),
    );
    const result = await importService.importFile(csv);
    expect(result).toMatchObject({ recordsRead: 2, recordsCreated: 1 });
    expect(result.errors[0].row).toBe(5);
    const medicine = await prisma.medicine.findFirst({ where: { name: 'E2E Comment' } });
    expect(medicine!.sourceUrl).toBe('https://example.com/p#tab');
  });

  it('records the batch source only when all rows share one', async () => {
    const source = await prisma.dataSource.findUnique({ where: { code: SOURCE_CODE } });
    const single = await importService.importFile(
      writeCsv('one-source.csv', [HEADER, row('E2E Src A', '10')].join('\n')),
    );
    const mixed = await importService.importFile(
      writeCsv(
        'two-sources.csv',
        [HEADER, row('E2E Src B', '10'), row('E2E Src C', '10', OTHER_SOURCE_CODE)].join('\n'),
      ),
    );
    const sourceOf = async (id: number) =>
      (await prisma.importBatch.findUnique({ where: { id } }))!.sourceId;
    expect(await sourceOf(single.batchId)).toBe(source!.id);
    expect(await sourceOf(mixed.batchId)).toBeNull();
  });

  it('logs a warning when a different source disagrees', async () => {
    await importService.importFile(
      writeCsv(
        'dispute-1.csv',
        [HEADER, row('E2E Dispute', '10'), row('E2E Dispute V', '10')].join('\n'),
      ),
    );
    await prisma.medicine.updateMany({
      where: { name: 'E2E Dispute V' },
      data: { verified: true },
    });

    const result = await importService.importFile(
      writeCsv(
        'dispute-2.csv',
        [
          HEADER,
          row('E2E Dispute', '12', OTHER_SOURCE_CODE),
          row('E2E Dispute V', '12', OTHER_SOURCE_CODE),
        ].join('\n'),
      ),
    );

    expect(result).toMatchObject({ status: 'SUCCEEDED', recordsUpdated: 1, recordsVerified: 1 });
    const batch = await prisma.importBatch.findUnique({ where: { id: result.batchId } });
    expect(batch!.errorLog).toEqual([
      expect.objectContaining({ row: 2, warning: expect.stringContaining('the newer import won') }),
      expect.objectContaining({
        row: 3,
        warning: expect.stringContaining('kept the verified record'),
      }),
    ]);
  });

  describe('sourceCode on an existing sourced record', () => {
    const name = 'E2E Provenance';
    const URL_A = 'https://example.com/a';
    const base = 'name,generic,manufacturer,dosageForm,strength,pricePkr';
    const values = (price: string) => `${name},${GENERIC},${MANUFACTURER},TABLET,1 mg,${price}`;
    const stored = () =>
      prisma.medicine.findFirst({ where: { name }, include: { source: true } });
    const importLines = (file: string, ...lines: string[]) =>
      importService.importFile(writeCsv(file, lines.join('\n')));

    beforeEach(async () => {
      await prisma.medicine.deleteMany({ where: { name } });
      await importLines(
        'prov-setup.csv',
        `${base},sourceCode,sourceRecordId,sourceUrl`,
        `${values('10')},${SOURCE_CODE},R-1,${URL_A}`,
      );
    });

    it('absent columns leave the source alone, and a re-import is skipped', async () => {
      const update = await importLines('prov-absent.csv', base, values('20'));
      expect(update.rows[0]).toMatchObject({ status: 'update', changes: ['pricePkr: 10 -> 20'] });
      expect(await stored()).toMatchObject({
        source: { code: SOURCE_CODE },
        sourceUrl: URL_A,
        sourceRecordId: 'R-1',
      });

      const again = await importLines('prov-absent.csv', base, values('20'));
      expect(again).toMatchObject({ recordsUpdated: 0, recordsSkipped: 1 });
    });

    it('empty values clear the source, and a re-import is skipped', async () => {
      const lines = [`${base},sourceCode,sourceRecordId,sourceUrl`, `${values('10')},,,`];
      expect(await importLines('prov-empty.csv', ...lines)).toMatchObject({ recordsUpdated: 1 });
      expect(await stored()).toMatchObject({
        sourceId: null,
        sourceUrl: null,
        sourceRecordId: null,
      });
      expect(await importLines('prov-empty.csv', ...lines)).toMatchObject({ recordsSkipped: 1 });
    });

    it('a value sets the source', async () => {
      const result = await importLines(
        'prov-value.csv',
        `${base},sourceCode`,
        `${values('10')},${OTHER_SOURCE_CODE}`,
      );
      expect(result).toMatchObject({ recordsUpdated: 1 });
      expect((await stored())!.source!.code).toBe(OTHER_SOURCE_CODE);
    });

    it('a new record without a sourceCode column has no source', async () => {
      await prisma.medicine.deleteMany({ where: { name } });
      await importLines('prov-new.csv', base, values('10'));
      expect((await stored())!.sourceId).toBeNull();
    });
  });

  describe('error log contents', () => {
    let logged: jest.SpyInstance;
    beforeEach(() => {
      logged = jest.spyOn(Logger.prototype, 'error').mockImplementation();
    });
    afterEach(() => logged.mockRestore());

    const generic = (n: number) =>
      `Database error while processing row ${n}. Contact maintainers with the batch id.`;

    it('an unexpected database error is stored as a short generic message', async () => {
      // Too large for the price column, so Postgres itself rejects the row.
      const csv = writeCsv(
        'db-error.csv',
        [HEADER, row('E2E Overflow', '99999999999999'), row('E2E After Overflow', '10')].join('\n'),
      );

      const result = await importService.importFile(csv);

      expect(result).toMatchObject({ status: 'PARTIAL', recordsCreated: 1 });
      const batch = await prisma.importBatch.findUnique({ where: { id: result.batchId } });
      expect(batch!.errorLog).toEqual([{ row: 2, name: 'E2E Overflow', error: generic(2) }]);
      // The operator still gets the real cause.
      expect(logged.mock.calls[0][1]).toContain('numeric field overflow');
    });

    it('never exposes stack traces, SQL, connection strings or paths', () => {
      const secrets = [
        new Error('connect postgresql://user:secret@db:5432/prod failed'),
        new Error("ENOENT: open 'C:\\Users\\someone\\file.csv'"),
        new TypeError('SELECT * FROM "Medicine" exploded'),
        'a thrown string',
        { password: 'secret' },
        undefined,
      ];
      for (const e of secrets) expect(publicRowError(e, 7)).toBe(generic(7));
    });

    it('keeps the description of a documented Prisma error, without the code excerpt', async () => {
      await importService.importFile(
        writeCsv('unique.csv', [HEADER, row('E2E Unique', '10')].join('\n')),
      );
      const { id, createdAt, updatedAt, ...copy } = (await prisma.medicine.findFirst({
        where: { name: 'E2E Unique' },
      }))!;
      const error = await prisma.medicine.create({ data: copy }).catch((e) => e);

      expect(error.message).toContain('invocation in'); // the raw message does leak
      expect(publicRowError(error, 2)).toBe(
        'Unique constraint failed on the fields: (`name`,`manufacturerId`,`strength`,`dosageForm`) (P2002)',
      );
    });

    it('falls back when a documented error carries internals', () => {
      const known = (code: string, message: string) =>
        new Prisma.PrismaClientKnownRequestError(message, { code, clientVersion: 'x' });
      expect(publicRowError(known('P2010', 'Raw query failed. SELECT 1'), 3)).toBe(generic(3));
      expect(publicRowError(known('P2024', 'timeout at postgresql://u:p@h/db'), 3)).toBe(generic(3));
      expect(publicRowError(known('P1001', "Can't reach database server at db"), 3)).toBe(generic(3));
    });
  });
});
