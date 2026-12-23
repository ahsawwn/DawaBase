import request from 'supertest';
import { createIsolatedApp, IsolatedApp } from './isolated-app';

jest.setTimeout(60_000);

const DAY = 24 * 60 * 60 * 1000;

// Steps build on each other: no batches -> import -> stale -> old -> failed.
describe('/v1/sources freshness (e2e)', () => {
  let ctx: IsolatedApp;
  const get = async (path = '') =>
    (await request(ctx.app.getHttpServer()).get(`/v1/sources${path}`).expect(200)).body;
  const drap = async () => (await get()).items.find((s: { code: string }) => s.code === 'drap');

  beforeAll(async () => {
    ctx = await createIsolatedApp();
    ctx.seedSources();
  });
  afterAll(() => ctx?.close());
  beforeEach(() => ctx.clearCache());

  it('no batches: UNKNOWN, nothing fetched; automated only where an adapter exists', async () => {
    const { items } = await get();
    const byCode = Object.fromEntries(items.map((s: { code: string }) => [s.code, s]));
    expect(byCode['manufacturer-getz']).toMatchObject({ automated: true, healthStatus: 'UNKNOWN', lastFetchedAt: null });
    expect(byCode['manufacturer-gsk-pk'].automated).toBe(true);
    expect(byCode['manufacturer-highnoon'].automated).toBe(true);
    expect(byCode.drap).toMatchObject({
      automated: false,
      lastFetchedAt: null,
      lastError: null,
      lastErrorAt: null,
      healthStatus: 'UNKNOWN',
      staleMedicineCount: 0,
    });
  });

  it('after an import: OK, with lastFetchedAt from the batch', async () => {
    const result = await ctx.importCsv('sources.csv', [
      'name,generic,manufacturer,dosageForm,strength,sourceCode',
      'Fresh A,Fresh Generic,Fresh Maker,TABLET,1 mg,drap',
      'Fresh B,Fresh Generic,Fresh Maker,TABLET,2 mg,drap',
    ]);
    const batch = await ctx.prisma.importBatch.findUniqueOrThrow({ where: { id: result.batchId } });
    expect(await drap()).toMatchObject({
      healthStatus: 'OK',
      lastFetchedAt: batch.completedAt!.toISOString(),
      staleMedicineCount: 0,
    });
  });

  it('counts medicines not synced for SYNC_STALE_DAYS', async () => {
    await ctx.prisma.medicine.updateMany({
      where: { name: 'Fresh A' },
      data: { lastSyncedAt: new Date(Date.now() - 31 * DAY) },
    });
    expect((await drap()).staleMedicineCount).toBe(1);
  });

  it('WARN once the last good batch is older than SOURCE_HEALTH_WARN_DAYS', async () => {
    await ctx.prisma.importBatch.updateMany({ data: { completedAt: new Date(Date.now() - 9 * DAY) } });
    expect((await drap()).healthStatus).toBe('WARN');
  });

  it('FAIL after a failed batch, with its first error; the detail page agrees', async () => {
    const source = await ctx.prisma.dataSource.findUniqueOrThrow({ where: { code: 'drap' } });
    const failed = await ctx.prisma.importBatch.create({
      data: {
        sourceId: source.id,
        filename: 'https://e.dra.gov.pk/public/price',
        status: 'FAILED',
        completedAt: new Date(),
        errorLog: [{ row: 0, error: 'refresh: health check failed: expected 10+ products, found 0' }],
      },
    });
    const expected = {
      healthStatus: 'FAIL',
      lastError: 'refresh: health check failed: expected 10+ products, found 0',
      lastErrorAt: failed.completedAt!.toISOString(),
      staleMedicineCount: 1,
    };
    expect(await drap()).toMatchObject(expected);

    const detail = await get('/drap');
    expect(detail).toMatchObject({ ...expected, automated: false, medicineCount: 2 });
    expect(detail.medicines).toHaveLength(2);
  });
});
