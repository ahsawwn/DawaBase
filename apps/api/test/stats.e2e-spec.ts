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
    });
    expect(stats.bySource).toContainEqual({
      sourceCode: 'drap',
      sourceName: 'Drug Regulatory Authority of Pakistan',
      count: 2,
    });
    expect(stats.byCategory).toContainEqual({ categoryName: null, count: 2 });
    expect(stats.byDosageForm).toContainEqual({ form: 'PATCH', count: 1 });
  });

  it('serves repeat requests from the cache', async () => {
    const first = await getStats();
    await ctx.prisma.medicine.deleteMany({ where: { name: 'Stats B' } });
    expect(await getStats()).toEqual(first);
    await ctx.clearCache();
    expect((await getStats()).medicines).toBe(first.medicines - 1);
  });
});
