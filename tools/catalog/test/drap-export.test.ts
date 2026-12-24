import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { toCsv } from '../src/export';
import { batchPrefix, exportRunName, toCanonical } from '../src/sources/drap-export';
import { parsePartRange } from '../src/sources/drap-import';

describe('drap export', () => {
  const row = {
    id: 7,
    brand: 'Azolive',
    generic_names: '["Azithromycin"]',
    manufacturer_canonical: 'Olive Laboratories',
    dosage_form_enum: 'TABLET',
    strength: '250 mg',
    pack_size: '6 tablets',
    price_pkr: '300.99',
    source_record_id: '038233',
    source_url: 'https://e.dra.gov.pk/public/price',
  };
  it('maps a normalized row to the importer columns, category blank', () => {
    assert.equal(
      toCsv([toCanonical(row)]).split('\n')[1],
      'Azolive,Azithromycin,Olive Laboratories,,TABLET,250 mg,6 tablets,300.99,,drap,038233,https://e.dra.gov.pk/public/price',
    );
  });
  it('refuses combinations', () => {
    assert.throws(() => toCanonical({ ...row, generic_names: '["A","B"]' }));
  });
  it('names runs and batches by date', () => {
    assert.equal(exportRunName({ run_date: '2026-12-24' }), 'drap-2026-12-24');
    assert.equal(batchPrefix({ run_date: '2026-12-24' }), 'bulk-drap-2026-12-24');
  });
});

describe('parsePartRange', () => {
  it('defaults to every part', () => assert.deepEqual(parsePartRange(null, 3), [1, 2, 3]));
  it('reads one part or a range', () => {
    assert.deepEqual(parsePartRange('1', 26), [1]);
    assert.deepEqual(parsePartRange('2-4', 26), [2, 3, 4]);
  });
  it('rejects parts that do not exist', () => {
    assert.throws(() => parsePartRange('27', 26));
    assert.throws(() => parsePartRange('0', 26));
    assert.throws(() => parsePartRange('4-2', 26));
  });
});
