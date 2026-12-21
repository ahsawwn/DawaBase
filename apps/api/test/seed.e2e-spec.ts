import { createIsolatedApp, IsolatedApp } from './isolated-app';

jest.setTimeout(60_000);

describe('prisma/seed.ts (e2e)', () => {
  let ctx: IsolatedApp;

  beforeAll(async () => {
    ctx = await createIsolatedApp();
  });
  afterAll(() => ctx?.close());

  it('re-seeding leaves existing medicines alone and restores missing ones', async () => {
    ctx.seed();
    const total = await ctx.prisma.medicine.count();

    await ctx.importCsv('real.csv', [
      'name,generic,manufacturer,dosageForm,strength,packSize,pricePkr,sourceCode',
      'Panadol,Paracetamol,GSK Pakistan,TABLET,500 mg,200 tablets,999,manufacturer-gsk-pk',
    ]);
    await ctx.prisma.medicine.updateMany({
      where: { name: 'Brufen' },
      data: { pricePkr: 888, verified: true, verifiedBy: 'e2e' },
    });
    await ctx.prisma.medicine.deleteMany({ where: { name: 'Disprin' } });
    const existing = () =>
      ctx.prisma.medicine.findMany({ where: { name: { not: 'Disprin' } }, orderBy: { id: 'asc' } });
    const before = await existing();

    ctx.seed();

    expect(await existing()).toEqual(before);
    expect(await ctx.prisma.medicine.count()).toBe(total);
  });
});
