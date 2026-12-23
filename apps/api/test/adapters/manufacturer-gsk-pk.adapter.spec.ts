import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GSK_LIST_URL, ManufacturerGskPkAdapter } from '../../src/adapters/manufacturer-gsk-pk.adapter';
import { SourceStructureError } from '../../src/adapters/types';
import { curatedRows } from './curated';

const body = readFileSync(join(__dirname, '..', 'fixtures', 'manufacturer-gsk-pk', 'products-a-z.html'), 'utf-8');
const index = [{ url: GSK_LIST_URL, status: 200, body }];

describe('ManufacturerGskPkAdapter', () => {
  const adapter = new ManufacturerGskPkAdapter();

  it('passes the health check, and fails it without the table', () => {
    expect(adapter.healthCheck(index)).toEqual({ ok: true, message: '160 products listed', productCount: 160 });
    const redesigned = [{ url: GSK_LIST_URL, status: 200, body: '<title>GSK</title><div>Our medicines</div>' }];
    expect(adapter.healthCheck(redesigned).ok).toBe(false);
  });

  it('parses single-ingredient medicines with a form and strength', () => {
    const { records } = adapter.parse(index);
    expect(records.length).toBeGreaterThanOrEqual(15);
    expect(records[0]).toEqual(
      expect.objectContaining({ name: expect.any(String), strength: expect.any(String), dosageForm: expect.any(String) }),
    );
    expect(records).toContainEqual({
      name: 'Cip Val',
      generic: 'Ciprofloxacin Hydrochloride',
      manufacturer: 'GSK Pakistan',
      dosageForm: 'TABLET',
      strength: '250 mg',
      sourceUrl: GSK_LIST_URL,
    });
  });

  it('reproduces every row of the curated GSK CSV', () => {
    const { records } = adapter.parse(index);
    const key = (r: { name: string; dosageForm: string; strength: string; generic?: string }) =>
      `${r.name}|${r.dosageForm}|${r.strength}|${(r.generic ?? '').toLowerCase()}`;
    const parsed = new Set(records.map(key));
    for (const row of curatedRows('real-manufacturer-gsk-pk-001.csv')) {
      expect(parsed).toContain(key(row));
    }
  });

  it('skips combinations, vaccines and rows without a form', () => {
    const { records, skipped } = adapter.parse(index);
    expect(records.find((r) => r.name.startsWith('Ampiclox'))).toBeUndefined();
    expect(skipped).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'Ampiclox 250mg Capsules', reason: expect.stringContaining('combination') }),
        expect.objectContaining({ name: 'Ceporex Paed Drops', reason: 'no dosage form in the trademark' }),
        expect.objectContaining({ reason: 'product area Vaccines' }),
      ]),
    );
  });

  it('throws when the table has no rows', () => {
    const empty = [{ url: GSK_LIST_URL, status: 200, body: '<table><thead><tr><th>Trademark</th></tr></thead></table>' }];
    expect(() => adapter.parse(empty)).toThrow(SourceStructureError);
  });
});
