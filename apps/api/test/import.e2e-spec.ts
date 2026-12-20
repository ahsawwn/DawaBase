// Prerequisite: `pnpm --filter api exec prisma db seed` has been run
// against the dev DB. These tests create and clean up their own
// "E2E Test *" fixtures — they never touch the Phase 1 seed medicines
// or the Phase 3 demo dataset, so they're safe to run alongside
// app.e2e-spec.ts against the same database.
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { ImportService } from '../src/import/import.service';

const MANUFACTURER = 'E2E Test Manufacturer';
const GENERIC = 'E2E Test Generic';
const SOURCE_CODE = 'e2e-test-source';

describe('Import pipeline (e2e)', () => {
  let prisma: PrismaService;
  let importService: ImportService;
  let tmpDir: string;

  function writeCsv(name: string, content: string): string {
    const filePath = join(tmpDir, name);
    writeFileSync(filePath, content, 'utf-8');
    return filePath;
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
  });

  afterAll(async () => {
    const manufacturer = await prisma.manufacturer.findUnique({ where: { name: MANUFACTURER } });
    if (manufacturer) {
      await prisma.medicine.deleteMany({ where: { manufacturerId: manufacturer.id } });
      await prisma.manufacturer.delete({ where: { id: manufacturer.id } });
    }
    await prisma.generic.deleteMany({ where: { name: GENERIC } });
    await prisma.dataSource.deleteMany({ where: { code: SOURCE_CODE } });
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
});
