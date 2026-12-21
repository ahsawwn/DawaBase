import request from 'supertest';
import { createIsolatedApp, IsolatedApp } from './isolated-app';

jest.setTimeout(60_000);

// Medicine lists must come back in a stable order: by the sort field, then by
// id, so paging through rows that tie returns every row exactly once.
describe('medicine sort order (e2e)', () => {
  let ctx: IsolatedApp;
  let ids: number[]; // the five "Tie Brand" rows, in id order
  let firstId: number; // "Aaa Brand": newest row, but first by name
  let tieGenericId: number;

  const get = async (path: string) =>
    (await request(ctx.app.getHttpServer()).get(`/v1${path}`).expect(200)).body;

  beforeAll(async () => {
    ctx = await createIsolatedApp();
    ctx.seedSources();
    await ctx.importCsv('ties.csv', [
      'name,generic,manufacturer,category,dosageForm,strength,sourceCode',
      ...[1, 2, 3, 4, 5].map((n) => `Tie Brand,Tie Generic,Tie Maker,Tie Category,TABLET,${n} mg,drap`),
      'Aaa Brand,Other Generic,Tie Maker,Tie Category,TABLET,1 mg,drap',
    ]);
    const rows = await ctx.prisma.medicine.findMany({ orderBy: { id: 'asc' } });
    ids = rows.filter((m) => m.name === 'Tie Brand').map((m) => m.id);
    firstId = rows.find((m) => m.name === 'Aaa Brand')!.id;
    tieGenericId = rows.find((m) => m.name === 'Tie Brand')!.genericId;
    // Rewriting the first rows moves them to the end of the table on disk, so
    // without a tie-breaker Postgres tends to return them last.
    for (const id of ids.slice(0, 2)) {
      await ctx.prisma.medicine.update({ where: { id }, data: { description: 'moved' } });
    }
  });
  afterAll(() => ctx?.close());

  describe('GET /medicines', () => {
    const pageThrough = async (query: string) => {
      const seen: number[] = [];
      for (let offset = 0; offset < ids.length; offset++) {
        const { items } = await get(`/medicines?genericId=${tieGenericId}&${query}&limit=1&offset=${offset}`);
        seen.push(items[0].id);
      }
      return seen;
    };

    it.each(['name', 'pricePkr'])('sort=%s pages ties in id order', async (sort) => {
      expect(ids).toHaveLength(5);
      expect(await pageThrough(`sort=${sort}`)).toEqual(ids);
      expect(await pageThrough(`sort=${sort}&order=desc`)).toEqual([...ids].reverse());
    });
  });

  describe('nested medicine lists, by name then id', () => {
    const nestedIds = (body: any) => body.medicines.map((m: any) => m.id);

    it('GET /generics/:id', async () => {
      expect(nestedIds(await get(`/generics/${tieGenericId}`))).toEqual(ids);
    });

    it.each(['categories', 'manufacturers'])('GET /%s/:id', async (resource) => {
      const { items } = await get(`/${resource}`);
      expect(items).toHaveLength(1);
      expect(nestedIds(await get(`/${resource}/${items[0].id}`))).toEqual([firstId, ...ids]);
    });

    it('GET /sources/:code', async () => {
      expect(nestedIds(await get('/sources/drap'))).toEqual([firstId, ...ids]);
    });
  });
});
