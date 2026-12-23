// The refresh pipeline end to end, with a fake adapter instead of the network.
import { ImportService } from '../src/import/import.service';
import { reconcileGeneric, RefreshService } from '../src/refresh/refresh.service';
import { FetchedPage, HealthResult, MedicineRecord, ParseResult, ProductRef, SourceAdapter } from '../src/adapters/types';
import { createIsolatedApp, IsolatedApp } from './isolated-app';

jest.setTimeout(60_000);

const CODE = 'manufacturer-getz';
const MAKER = 'Refresh Test Maker';
const page = (n: number) => `https://refresh.test/product/${n}/`;
const HEADER = 'name,generic,manufacturer,category,dosageForm,strength,packSize,pricePkr,description,sourceCode,sourceRecordId,sourceUrl';
const row = (name: string, generic: string, strength: string, url: string) =>
  `${name},${generic},${MAKER},Gastrointestinal,TABLET,${strength},,,,${CODE},,${url}`;

class FakeAdapter implements SourceAdapter {
  readonly sourceCode = CODE;
  readonly label = 'Fake Getz';
  readonly indexUrls = ['https://refresh.test/list'];
  readonly crawlDelayMs = 0;
  readonly sourcedFields = ['generic', 'sourceUrl'] as const;
  readonly genericAliases = { 'Coated Omeprazole': 'Omeprazole' };
  healthy = true;
  fetchedDetails: string[] = [];
  records: MedicineRecord[] = [];
  refs: ProductRef[] = [];

  async fetchIndex(): Promise<FetchedPage[]> {
    return [{ url: this.indexUrls[0], status: 200, body: 'list' }];
  }
  healthCheck(): HealthResult {
    return this.healthy
      ? { ok: true, message: `${this.refs.length} products listed`, productCount: this.refs.length }
      : { ok: false, message: 'expected 10+ products, found 0', productCount: 0 };
  }
  listProducts(): ProductRef[] {
    return this.refs;
  }
  async fetchDetails(refs: ProductRef[]): Promise<FetchedPage[]> {
    this.fetchedDetails = refs.map((r) => r.url);
    return refs.map((r) => ({ url: r.url, status: 200, body: '' }));
  }
  parse(_index: FetchedPage[], details: FetchedPage[]): ParseResult {
    const urls = new Set(details.map((d) => d.url));
    return { records: this.records.filter((r) => urls.has(r.sourceUrl!)), skipped: [] };
  }
}

const rec = (name: string, generic: string, strength: string, url: string): MedicineRecord => ({
  name,
  generic,
  manufacturer: MAKER,
  dosageForm: 'TABLET',
  strength,
  sourceUrl: url,
});

describe('data:refresh (e2e)', () => {
  let ctx: IsolatedApp;
  let service: RefreshService;
  let adapter: FakeAdapter;
  const now = new Date('2026-12-23T08:00:00.000Z');
  const medicine = (name: string, strength: string) =>
    ctx.prisma.medicine.findFirstOrThrow({ where: { name, strength }, include: { generic: true, category: true } });

  beforeAll(async () => {
    ctx = await createIsolatedApp();
    ctx.seedSources();
    service = new RefreshService(ctx.prisma, ctx.app.get(ImportService));
    await ctx.importCsv('curated.csv', [
      HEADER,
      row('Alpha', 'Omeprazole', '20 mg', page(1)),
      row('Beta', 'Montelukast', '10 mg', page(1)),
      row('Gamma', 'Omeprazole', '40 mg', page(2)),
      row('Delta', 'Omeprazole', '5 mg', page(3)),
    ]);
    const gamma = await medicine('Gamma', '40 mg');
    await ctx.prisma.medicine.update({
      where: { id: gamma.id },
      data: { verified: true, verifiedBy: 'e2e', verifiedAt: now },
    });
    await ctx.prisma.medicine.updateMany({ data: { lastSyncedAt: new Date('2026-01-01T00:00:00.000Z') } });
  });
  afterAll(() => ctx?.close());

  beforeEach(() => {
    adapter = new FakeAdapter();
    // Page 3 (Delta) is gone from the source; page 4 is a product we don't have.
    adapter.refs = [1, 2, 4].map((n) => ({ name: `Product ${n}`, url: page(n) }));
    adapter.records = [
      rec('Alpha', 'Coated Omeprazole', '20 mg', page(1)),
      rec('Beta', 'Montelukast sodium', '10 mg', page(1)),
      rec('Beta', 'Montelukast sodium', '99 mg', page(1)),
      rec('Gamma', 'Omeprazole', '40 mg', page(2)),
      rec('Newbrand', 'Omeprazole', '1 mg', page(4)),
    ];
  });

  it('keeps the stored generic when the source names the same ingredient', () => {
    expect(reconcileGeneric('montelukast SODIUM', 'Montelukast')).toBe('Montelukast');
    expect(reconcileGeneric('Atorvastatin calcium trihydrate', 'Atorvastatin')).toBe('Atorvastatin');
    expect(reconcileGeneric('Levocetirizine dihydrochloride', 'Levocetirizine Dihydrochloride')).toBe(
      'Levocetirizine Dihydrochloride',
    );
    expect(reconcileGeneric('Enteric-coated Aspirin', 'Aspirin', { 'Enteric-coated Aspirin': 'Aspirin' })).toBe('Aspirin');
    expect(reconcileGeneric('Amoxicillin + Clavulanic Acid', 'Amoxicillin')).toBe('Amoxicillin + Clavulanic Acid');
    expect(reconcileGeneric('Esomeprazole', 'Omeprazole')).toBe('Esomeprazole');
  });

  it('dry run: fetches only known pages, reports new and missing, writes nothing', async () => {
    const batches = await ctx.prisma.importBatch.count();
    const r = await service.refresh(adapter, { dryRun: true, now });

    expect(adapter.fetchedDetails).toEqual([page(1), page(2)]);
    expect(r).toMatchObject({ status: 'DRY_RUN', productsListed: 3, matched: 3, touched: 0 });
    expect(r.plan).toMatchObject({ recordsCreated: 0, recordsUpdated: 0, recordsSkipped: 2, recordsVerified: 1 });
    expect(r.newOnSource).toEqual(['Product 4', 'Beta 99 mg tablet (on a known page)']);
    expect(r.missingFromSource).toEqual(['Delta 5 mg tablet']);
    expect(await ctx.prisma.importBatch.count()).toBe(batches);
  });

  it('import: no creates, categories kept, unchanged rows marked synced', async () => {
    const before = await ctx.prisma.medicine.count();
    const r = await service.refresh(adapter, { now });

    expect(r).toMatchObject({ status: 'SUCCEEDED', matched: 3, touched: 3 });
    expect(r.plan).toMatchObject({ recordsCreated: 0, recordsUpdated: 0 });
    expect(await ctx.prisma.medicine.count()).toBe(before);

    const batch = await ctx.prisma.importBatch.findUniqueOrThrow({ where: { id: r.batchId }, include: { source: true } });
    expect(batch).toMatchObject({ label: 'refresh-manufacturer-getz-2026-12-23', status: 'SUCCEEDED' });
    expect(batch.source?.code).toBe(CODE);

    for (const [name, strength] of [['Alpha', '20 mg'], ['Beta', '10 mg'], ['Gamma', '40 mg']]) {
      const m = await medicine(name, strength);
      expect(m.lastSyncedAt).toEqual(now);
      expect(m.category?.name).toBe('Gastrointestinal');
    }
    expect((await medicine('Beta', '10 mg')).generic.name).toBe('Montelukast');
    expect((await medicine('Delta', '5 mg')).lastSyncedAt).toEqual(new Date('2026-01-01T00:00:00.000Z'));
    expect((await medicine('Gamma', '40 mg')).verified).toBe(true);
  });

  it('a real change updates the record and still keeps its category', async () => {
    adapter.records[0] = rec('Alpha', 'Esomeprazole', '20 mg', page(1));
    const r = await service.refresh(adapter, { now });
    expect(r.plan).toMatchObject({ recordsUpdated: 1, recordsSkipped: 1, recordsVerified: 1 });
    const alpha = await medicine('Alpha', '20 mg');
    expect(alpha.generic.name).toBe('Esomeprazole');
    expect(alpha.category?.name).toBe('Gastrointestinal');
  });

  it('a failed health check imports nothing and logs a FAILED batch for the source', async () => {
    adapter.healthy = false;
    const dry = await service.refresh(adapter, { dryRun: true, now });
    expect(dry.status).toBe('FAILED');
    expect(dry.batchId).toBeUndefined();
    expect(dry.error).toContain('health check failed');

    const r = await service.refresh(adapter, { now });
    expect(adapter.fetchedDetails).toEqual([]);
    const batch = await ctx.prisma.importBatch.findUniqueOrThrow({ where: { id: r.batchId }, include: { source: true } });
    expect(batch.status).toBe('FAILED');
    expect(batch.source?.code).toBe(CODE);
    expect(batch.errorLog).toEqual([{ row: 0, error: 'refresh: health check failed: expected 10+ products, found 0' }]);
  });
});
