import request from 'supertest';
import { createIsolatedApp, IsolatedApp } from './isolated-app';

jest.setTimeout(60_000);

const sum = (items: Array<{ count: number }>) => items.reduce((n, i) => n + i.count, 0);

// Steps build on each other: empty -> seeded -> after an import.
describe('GET /v1/stats (e2e)', () => {
  let ctx: IsolatedApp;

  const getStats = async () =>
    (await request(ctx.app.getHttpServer()).get('/v1/stats').expect(200)).body;

  beforeAll(async () => {
    ctx = await createIsolatedApp();
  });
  afterAll(() => ctx?.close());
  beforeEach(() => ctx.clearCache());

  it('empty DB: zero counts, empty breakdowns, no last import', async () => {
    expect(await getStats()).toEqual({
      medicines: 0,
      verified: 0,
      unverified: 0,
      bySource: [],
      byCategory: [],
      byDosageForm: [],
      lastImport: null,
      staleCount: 0,
      lastRefreshAt: null,
    });
  });

  it('seeded DB: every breakdown adds up to the total', async () => {
    ctx.seed();
    const total = await ctx.prisma.medicine.count();
    const stats = await getStats();

    expect(total).toBeGreaterThan(0);
    expect(stats).toMatchObject({ medicines: total, verified: 0, unverified: total });
    expect(stats.bySource).toEqual([{ sourceCode: null, sourceName: null, count: total }]);
    expect(sum(stats.byCategory)).toBe(total);
    expect(sum(stats.byDosageForm)).toBe(total);
    expect(stats.byDosageForm[0].form).toBe('TABLET');
    expect(stats.lastImport).toBeNull();
    // Demo medicines were never synced from a source.
    expect(stats).toMatchObject({ staleCount: total, lastRefreshAt: null });
  });

  it('after an import: counts the source, the verified row and the last batch', async () => {
    const before = await getStats();
    await ctx.clearCache();
    const result = await ctx.importCsv(
      'stats.csv',
      [
        'name,generic,manufacturer,dosageForm,strength,sourceCode',
        'Stats A,Stats Generic,Stats Maker,TABLET,1 mg,drap',
        'Stats B,Stats Generic,Stats Maker,PATCH,1 mg,drap',
      ],
      'stats batch',
    );
    await ctx.prisma.medicine.updateMany({ where: { name: 'Stats A' }, data: { verified: true } });

    const stats = await getStats();
    expect(stats).toMatchObject({
      medicines: before.medicines + 2,
      verified: 1,
      unverified: before.medicines + 1,
      lastImport: {
        id: result.batchId,
        label: 'stats batch',
        status: 'SUCCEEDED',
        completedAt: expect.any(String),
        recordsCreated: 2,
        recordsUpdated: 0,
      },
      // The two imported medicines were just synced.
      staleCount: before.medicines,
    });
    const batch = await ctx.prisma.importBatch.findUniqueOrThrow({ where: { id: result.batchId } });
    expect(stats.lastRefreshAt).toBe(batch.completedAt!.toISOString());
    expect(stats.bySource).toContainEqual({
      sourceCode: 'drap',
      sourceName: 'Drug Regulatory Authority of Pakistan',
      count: 2,
    });
    expect(stats.byCategory).toContainEqual({ categoryName: null, count: 2 });
    expect(stats.byDosageForm).toContainEqual({ form: 'PATCH', count: 1 });
  });

  it('GET /v1/medicines?stale=true: never synced, or synced before SYNC_STALE_DAYS', async () => {
    const list = async (query: string) =>
      (await request(ctx.app.getHttpServer()).get(`/v1/medicines?limit=100${query}`).expect(200)).body;
    await ctx.prisma.medicine.updateMany({
      where: { name: 'Stats B' },
      data: { lastSyncedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000) },
    });
    const all = await list('');
    const stale = await list('&stale=true');
    expect(stale.total).toBe(all.total - 1);
    expect(stale.items.map((m: { name: string }) => m.name)).toContain('Stats B');
    expect(stale.items.map((m: { name: string }) => m.name)).not.toContain('Stats A');
    expect((await list('&stale=true&q=Stats')).items.map((m: { name: string }) => m.name)).toEqual(['Stats B']);
    expect((await list('&stale=false')).total).toBe(all.total);
  });

  it('serves repeat requests from the cache', async () => {
    const first = await getStats();
    await ctx.prisma.medicine.deleteMany({ where: { name: 'Stats B' } });
    expect(await getStats()).toEqual(first);
    await ctx.clearCache();
    expect((await getStats()).medicines).toBe(first.medicines - 1);
  });
});
