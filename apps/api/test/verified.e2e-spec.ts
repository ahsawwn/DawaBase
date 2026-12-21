import request from 'supertest';
import { createIsolatedApp, IsolatedApp } from './isolated-app';

jest.setTimeout(60_000);

// ADR-0006: unverified data is served, so every response must say which it is.
describe('verified flag in medicine responses (e2e)', () => {
  let ctx: IsolatedApp;
  const get = async (path: string) =>
    (await request(ctx.app.getHttpServer()).get(`/v1${path}`).expect(200)).body;

  beforeAll(async () => {
    ctx = await createIsolatedApp();
    ctx.seedSources();
    await ctx.importCsv('verified.csv', [
      'name,generic,manufacturer,category,dosageForm,strength,sourceCode',
      'Flag Checked,Flag Generic,Flag Maker,Flag Category,TABLET,1 mg,drap',
      'Flag Unchecked,Flag Generic,Flag Maker,Flag Category,TABLET,1 mg,drap',
    ]);
    await ctx.prisma.medicine.updateMany({
      where: { name: 'Flag Checked' },
      data: { verified: true },
    });
  });
  afterAll(() => ctx?.close());

  const flags = (items: any[]) =>
    Object.fromEntries(items.map((m) => [m.name, m.verified ?? m.extra?.verified]));
  const expected = { 'Flag Checked': true, 'Flag Unchecked': false };

  it('GET /medicines and /medicines/:id', async () => {
    const { items } = await get('/medicines');
    expect(flags(items)).toEqual(expected);
    expect(flags([await get(`/medicines/${items[0].id}`), await get(`/medicines/${items[1].id}`)])).toEqual(expected);
  });

  it.each(['generics', 'categories', 'manufacturers'])('GET /%s/:id', async (resource) => {
    const { items } = await get(`/${resource}`);
    expect(flags((await get(`/${resource}/${items[0].id}`)).medicines)).toEqual(expected);
  });

  it('GET /sources/:code', async () => {
    expect(flags((await get('/sources/drap')).medicines)).toEqual(expected);
  });

  it('GET /search, for medicines only', async () => {
    const { results } = await get('/search?q=flag');
    expect(flags(results.filter((r: any) => r.type === 'medicine'))).toEqual(expected);
    const others = results.filter((r: any) => r.type !== 'medicine');
    expect(others.length).toBeGreaterThan(0);
    for (const other of others) expect(other.extra).not.toHaveProperty('verified');
  });
});
