import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HIGHNOON_SITEMAP_URL, ManufacturerHighnoonAdapter } from '../../src/adapters/manufacturer-highnoon.adapter';
import { FetchedPage, SourceStructureError } from '../../src/adapters/types';
import { curatedRows } from './curated';

const dir = join(__dirname, '..', 'fixtures', 'manufacturer-highnoon');
const read = (file: string) => readFileSync(join(dir, file), 'utf-8');
const index: FetchedPage[] = [{ url: HIGHNOON_SITEMAP_URL, status: 200, body: read('sitemap.xml') }];
const details: FetchedPage[] = readdirSync(dir)
  .filter((f) => f.endsWith('.html'))
  .map((f) => ({ url: `https://highnoon-labs.com/hi_products/${f.replace(/\.html$/, '')}/`, status: 200, body: read(f) }));

describe('ManufacturerHighnoonAdapter', () => {
  const adapter = new ManufacturerHighnoonAdapter();

  it('lists the brand pages in the sitemap', () => {
    const refs = adapter.listProducts(index);
    expect(refs).toHaveLength(96);
    expect(refs).toContainEqual({ name: 'Rabecid', url: 'https://highnoon-labs.com/hi_products/rabecid-2/' });
    expect(adapter.healthCheck(index)).toEqual({ ok: true, message: '96 brand pages in the sitemap', productCount: 96 });
  });

  it('fails the health check on an empty sitemap', () => {
    const empty = [{ url: HIGHNOON_SITEMAP_URL, status: 200, body: '<urlset></urlset>' }];
    expect(adapter.healthCheck(empty).ok).toBe(false);
  });

  it('reproduces every row of the curated Highnoon CSV, pack sizes included', () => {
    const { records } = adapter.parse(index, details);
    expect(records.length).toBeGreaterThanOrEqual(15);
    const key = (r: { name: string; dosageForm: string; strength: string; packSize?: string; sourceUrl?: string }) =>
      `${r.name}|${r.dosageForm}|${r.strength}|${r.packSize}|${r.sourceUrl}`;
    const parsed = new Set(records.map(key));
    for (const row of curatedRows('real-highnoon-001.csv')) {
      expect(parsed).toContain(key(row));
    }
  });

  it('keeps the source spelling of generics; the curated rewrites are aliases', () => {
    const { records } = adapter.parse(index, details);
    expect(records.find((r) => r.name === 'Loprin')?.generic).toBe('Enteric-coated Aspirin');
    expect(adapter.genericAliases['Enteric-coated Aspirin']).toBe('Aspirin');
    expect(records.find((r) => r.name === 'Prostam')?.generic).toBe('Tamsulosin HCI');
  });

  it('skips chewable tablets and liquids without a strength entry', () => {
    const { records, skipped } = adapter.parse(index, details);
    expect(records.find((r) => r.name === 'Montit' && r.strength === '5 mg')).toBeUndefined();
    expect(skipped).toContainEqual(expect.objectContaining({ name: 'Montit', reason: expect.stringContaining('Chewable') }));
  });

  it('throws when a brand page loses its sections', () => {
    const broken = [{ url: 'https://highnoon-labs.com/hi_products/axesom/', status: 200, body: '<h4>About</h4><p>New site</p>' }];
    expect(() => adapter.parse(index, broken)).toThrow(SourceStructureError);
  });
});
