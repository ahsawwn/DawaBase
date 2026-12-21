import request from 'supertest';
import { createIsolatedApp, IsolatedApp } from './isolated-app';

jest.setTimeout(60_000);

const HEADER = 'name,generic,manufacturer,dosageForm,strength,pricePkr';
const good = (name: string) => `${name},Imports Generic,Imports Maker,TABLET,1 mg,10`;
const bad = (name: string) => `${name},Imports Generic,Imports Maker,TABLET,1 mg,abc`;

describe('/v1/imports (e2e)', () => {
  let ctx: IsolatedApp;
  const get = (path: string) => request(ctx.app.getHttpServer()).get(`/v1/imports${path}`);

  beforeAll(async () => {
    ctx = await createIsolatedApp();
  });
  afterAll(() => ctx?.close());
  beforeEach(() => ctx.clearCache());

  it('empty DB: returns an empty page', async () => {
    const res = await get('').expect(200);
    expect(res.body).toEqual({ items: [], total: 0, limit: 20, offset: 0, hasMore: false });
  });

  it('lists batches newest first, paginated and filtered by status', async () => {
    const first = await ctx.importCsv('one.csv', [HEADER, good('A')], 'first');
    const second = await ctx.importCsv('two.csv', [HEADER, good('B'), bad('C')]);
    const third = await ctx.importCsv('three.csv', [HEADER, bad('D')]);

    const page = (await get('?limit=2').expect(200)).body;
    expect(page).toMatchObject({ total: 3, limit: 2, offset: 0, hasMore: true });
    expect(page.items.map((b: any) => b.id)).toEqual([third.batchId, second.batchId]);

    const rest = (await get('?limit=2&offset=2').expect(200)).body;
    expect(rest.hasMore).toBe(false);
    expect(rest.items).toEqual([
      {
        id: first.batchId,
        label: 'first',
        filename: 'one.csv', // no local directory
        status: 'SUCCEEDED',
        startedAt: expect.any(String),
        completedAt: expect.any(String),
        recordsRead: 1,
        recordsCreated: 1,
        recordsUpdated: 0,
        recordsSkipped: 0,
        recordsVerified: 0,
        errorCount: 0,
      },
    ]);

    const partial = (await get('?status=PARTIAL').expect(200)).body;
    expect(partial.total).toBe(1);
    expect(partial.items[0]).toMatchObject({ id: second.batchId, errorCount: 1 });
  });

  it('returns one batch with its full error log', async () => {
    const { batchId } = await ctx.importCsv('detail.csv', [HEADER, bad('E'), good('F'), bad('G')]);
    const { body } = await get(`/${batchId}`).expect(200);
    expect(body).toMatchObject({ id: batchId, status: 'PARTIAL', errorCount: 2 });
    expect(body.errorLog).toEqual([
      { row: 2, name: 'E', error: 'invalid pricePkr: abc' },
      { row: 4, name: 'G', error: 'invalid pricePkr: abc' },
    ]);
  });

  it('warnings appear in the log but are not counted as errors', async () => {
    const batch = await ctx.prisma.importBatch.create({
      data: {
        filename: 'C:\\Users\\someone\\warn.csv',
        status: 'SUCCEEDED',
        errorLog: [{ row: 2, name: 'H', warning: 'sources disagree' }],
      },
    });
    const { body } = await get(`/${batch.id}`).expect(200);
    expect(body).toMatchObject({ filename: 'warn.csv', errorCount: 0 });
    expect(body.errorLog).toHaveLength(1);
  });

  it.each(['?limit=0', '?limit=101', '?limit=abc', '?offset=-1', '?status=NOPE'])(
    'rejects %s with 400',
    async (query) => {
      const { body } = await get(query).expect(400);
      expect(body.error.code).toBe('BAD_REQUEST');
    },
  );

  it('unknown id returns 404, non-numeric id returns 400', async () => {
    const { body } = await get('/999999').expect(404);
    expect(body.error.code).toBe('NOT_FOUND');
    await get('/abc').expect(400);
  });
});
