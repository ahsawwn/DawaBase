import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { canonicalManufacturers, choosePack, clusterGenerics, medicineKey } from '../src/dedupe';

describe('canonicalManufacturers', () => {
  it('prefers the existing DawaBase name', () => {
    const { map, merges } = canonicalManufacturers(
      ['Highnoon Laboratories Ltd', 'Highnoon Laboratories Ltd', 'Highnoon Laboratories Limited'],
      ['Highnoon Laboratories', 'Getz Pharma'],
    );
    assert.equal(map.get('Highnoon Laboratories Ltd'), 'Highnoon Laboratories');
    assert.equal(map.get('Highnoon Laboratories Limited'), 'Highnoon Laboratories');
    assert.equal(merges.length, 1);
    assert.equal(merges[0].chosenFrom, 'dawabase');
  });
  it('otherwise keeps the most frequent spelling', () => {
    const { map } = canonicalManufacturers(
      ['Amson Vaccines & Pharma (Pvt.) Ltd.', 'Amson Vaccines & Pharma (Pvt.) Ltd', 'Amson Vaccines & Pharma (Pvt.) Ltd'],
      [],
    );
    assert.equal(map.get('Amson Vaccines & Pharma (Pvt.) Ltd.'), 'Amson Vaccines & Pharma (Pvt.) Ltd');
  });
  it('keeps different companies apart', () => {
    const { map } = canonicalManufacturers(['Getz Pharma', 'Getz Pharma Research'], []);
    assert.equal(map.get('Getz Pharma Research'), 'Getz Pharma Research');
  });
});

describe('clusterGenerics', () => {
  it('merges case variants', () => {
    const { map } = clusterGenerics(new Map([['Folic acid', 30], ['Folic Acid', 10]]), []);
    assert.equal(map.get('Folic Acid'), 'Folic acid');
  });
  it('merges a rare misspelling into a common name', () => {
    const { map, merges } = clusterGenerics(new Map([['Linezolid', 60], ['Linzolid', 3]]), []);
    assert.equal(map.get('Linzolid'), 'Linezolid');
    assert.deepEqual(merges.map((m) => m.kind), ['spelling']);
  });
  it('never merges two common names', () => {
    const { map } = clusterGenerics(
      new Map([['Prednisolone', 40], ['Prednisone', 12], ['Cefixime', 90], ['Cefepime', 20]]),
      [],
    );
    assert.equal(map.get('Prednisone'), 'Prednisone');
    assert.equal(map.get('Cefepime'), 'Cefepime');
  });
  it('never renames an existing DawaBase generic', () => {
    const { map } = clusterGenerics(new Map([['Cefixime', 90], ['Cefixim', 1]]), ['Cefixim']);
    assert.equal(map.get('Cefixim'), 'Cefixim');
  });
  it('does not merge a name that only adds a word', () => {
    const { map } = clusterGenerics(new Map([['Vitamin D', 80], ['Vitamin', 1]]), []);
    assert.equal(map.get('Vitamin'), 'Vitamin');
  });
  it('resolves chains of misspellings to the common name', () => {
    const { map, merges } = clusterGenerics(
      new Map([['Ondansetron', 280], ['Ondansteron', 8], ['Ondesteron', 1]]),
      [],
    );
    assert.equal(map.get('Ondansteron'), 'Ondansetron');
    assert.equal(map.get('Ondesteron'), 'Ondansetron');
    assert.ok(merges.every((m) => m.to === 'Ondansetron'));
  });
  it('needs a much bigger ratio for spellings seen 6 to 10 times', () => {
    const { map } = clusterGenerics(new Map([['Valproic Acid', 70], ['Valporic Acid', 9]]), []);
    assert.equal(map.get('Valporic Acid'), 'Valporic Acid');
  });
  it('leaves ambiguous misspellings alone', () => {
    const { map } = clusterGenerics(new Map([['Abcdefgh', 50], ['Abcdefgk', 50], ['Abcdefg', 2]]), []);
    assert.equal(map.get('Abcdefg'), 'Abcdefg');
  });
});

describe('choosePack', () => {
  it('prefers the newest price, then the smallest pack', () => {
    const rows = [
      { id: 1, effectiveFrom: '2024-07-01', packCount: 10 },
      { id: 2, effectiveFrom: '2026-07-23', packCount: 30 },
      { id: 3, effectiveFrom: '2026-07-23', packCount: 10 },
      { id: 4, effectiveFrom: '2026-07-23', packCount: null },
    ];
    assert.equal(choosePack(rows).id, 3);
    assert.equal(choosePack([rows[3], rows[1]]).id, 2);
  });
});

describe('medicineKey', () => {
  it('ignores case and legal suffixes', () => {
    assert.equal(
      medicineKey('Azolive', '250 mg', 'TABLET', 'Olive Laboratories (Pvt.) Ltd'),
      medicineKey('AZOLIVE', '250 MG', 'TABLET', 'Olive Laboratories'),
    );
  });
});
