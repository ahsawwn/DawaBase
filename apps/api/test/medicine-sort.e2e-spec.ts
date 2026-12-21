import request from 'supertest';
import { createIsolatedApp, IsolatedApp } from './isolated-app';

jest.setTimeout(60_000);

// Rows that tie on the sort field must come back in id order, so paging through
// them returns every row exactly once.
describe('medicine sort tie-breaker (e2e)', () => {
  let ctx: IsolatedApp;
  let ids: number[];

  beforeAll(async () => {
    ctx = await createIsolatedApp();
    ctx.seedSources();
    await ctx.importCsv('ties.csv', [
      'name,generic,manufacturer,category,dosageForm,strength',
      ...[1, 2, 3, 4, 5].map((n) => `Tie Brand,Tie Generic,Tie Maker,Tie Category,TABLET,${n} mg`),
    ]);
    ids = (await ctx.prisma.medicine.findMany({ select: { id: true }, orderBy: { id: 'asc' } })).map(
      (m) => m.id,
    );
    // Rewriting the first rows moves them to the end of the table on disk, so
    // without a tie-breaker Postgres tends to return them last.
    for (const id of ids.slice(0, 2)) {
      await ctx.prisma.medicine.update({ where: { id }, data: { description: 'moved' } });
    }
  });
  afterAll(() => ctx?.close());

  const pageThrough = async (query: string) => {
    const seen: number[] = [];
    for (let offset = 0; offset < ids.length; offset++) {
      const res = await request(ctx.app.getHttpServer())
        .get(`/v1/medicines?${query}&limit=1&offset=${offset}`)
        .expect(200);
      seen.push(res.body.items[0].id);
    }
    return seen;
  };

  it.each(['name', 'pricePkr'])('sort=%s pages ties in id order', async (sort) => {
    expect(ids).toHaveLength(5);
    expect(await pageThrough(`sort=${sort}`)).toEqual(ids);
    expect(await pageThrough(`sort=${sort}&order=desc`)).toEqual([...ids].reverse());
  });
});
