import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GETZ_LIST_URL, ManufacturerGetzAdapter } from '../../src/adapters/manufacturer-getz.adapter';
import { FetchedPage, SourceStructureError } from '../../src/adapters/types';
import { curatedRows } from './curated';

const dir = join(__dirname, '..', 'fixtures', 'manufacturer-getz');
const page = (url: string, file: string): FetchedPage => ({
  url,
  status: 200,
  body: readFileSync(join(dir, file), 'utf-8'),
});
const index = [page(GETZ_LIST_URL, 'list.html')];
const details = readdirSync(dir)
  .filter((f) => f !== 'list.html')
  .map((f) => page(`https://getzpharma.com/product/${f.replace(/\.html$/, '')}/`, f));

describe('ManufacturerGetzAdapter', () => {
  const adapter = new ManufacturerGetzAdapter();

  it('lists the Pakistan products', () => {
    const refs = adapter.listProducts(index);
    expect(refs).toHaveLength(188);
    expect(refs).toContainEqual({ name: 'Risek', generic: 'Omeprazole', url: 'https://getzpharma.com/product/risek/' });
  });

  it('passes the health check, and fails it when the list is gone', () => {
    expect(adapter.healthCheck(index)).toEqual({ ok: true, message: '188 products listed', productCount: 188 });
    const empty = [{ url: GETZ_LIST_URL, status: 200, body: '<title>Getz Pharma</title><p>Maintenance</p>' }];
    expect(adapter.healthCheck(empty)).toEqual({ ok: false, message: 'expected 10+ products, found 0', productCount: 0 });
  });

  it('parses one record per form and strength', () => {
    const { records } = adapter.parse(index, details);
    expect(records.length).toBeGreaterThanOrEqual(15);
    expect(records[0]).toEqual(
      expect.objectContaining({ name: expect.any(String), strength: expect.any(String), dosageForm: expect.any(String) }),
    );
    expect(records.every((r) => r.manufacturer === 'Getz Pharma')).toBe(true);
  });

  it('reproduces every row of the curated Getz CSV', () => {
    const { records } = adapter.parse(index, details);
    const key = (r: { name: string; dosageForm: string; strength: string; sourceUrl?: string }) =>
      `${r.name}|${r.dosageForm}|${r.strength}|${r.sourceUrl}`;
    const parsed = new Set(records.map(key));
    for (const row of curatedRows('real-manufacturer-getz-003.csv')) {
      expect(parsed).toContain(key(row));
    }
  });

  it('skips forms the schema lacks and combination strengths, with a reason', () => {
    const { skipped } = adapter.parse(index, details);
    expect(skipped).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'Montiget', reason: expect.stringContaining('Granules') }),
        expect.objectContaining({ name: 'Leflox', reason: expect.stringContaining('Injectable') }),
        expect.objectContaining({ name: 'Tasmi', reason: expect.stringContaining('40mg + 12.5mg') }),
      ]),
    );
  });

  it('throws when a product page loses its structure', () => {
    const broken = [{ url: 'https://getzpharma.com/product/risek/', status: 200, body: '<p>redesigned</p>' }];
    expect(() => adapter.parse(index, broken)).toThrow(SourceStructureError);
  });
});
