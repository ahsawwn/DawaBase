import { createIsolatedApp, IsolatedApp } from './isolated-app';

jest.setTimeout(60_000);

describe('prisma/seed-sources.ts (e2e)', () => {
  let ctx: IsolatedApp;

  // updatedAt changes on every upsert; everything else must stay the same.
  const sources = () =>
    ctx.prisma.dataSource.findMany({
      orderBy: { id: 'asc' },
      select: {
        id: true,
        code: true,
        name: true,
        description: true,
        homepageUrl: true,
        licenseType: true,
        isTrusted: true,
        createdAt: true,
      },
    });

  beforeAll(async () => {
    ctx = await createIsolatedApp();
  });
  afterAll(() => ctx?.close());

  it('adds the registry to an empty database, and no demo data', async () => {
    ctx.seedSources();
    expect(await sources()).toHaveLength(8);
    expect(await ctx.prisma.medicine.count()).toBe(0);
    expect(await ctx.prisma.manufacturer.count()).toBe(0);
  });

  it('running it again changes nothing, and keeps sources added by hand', async () => {
    await ctx.prisma.dataSource.create({ data: { code: 'custom', name: 'Custom' } });
    const before = await sources();
    ctx.seedSources();
    expect(await sources()).toEqual(before);
  });

  it('a row with a registered sourceCode can then be imported', async () => {
    const result = await ctx.importCsv('prod.csv', [
      'name,generic,manufacturer,dosageForm,strength,sourceCode',
      'Prod,Generic,Maker,TABLET,1 mg,drap',
    ]);
    expect(result).toMatchObject({ status: 'SUCCEEDED', recordsCreated: 1 });
  });
});
