import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  INDEX_URL,
  parseArgs,
  parseDrapPricePage,
  StructureError,
} from '../src/sources/drap-price';

const fixture = fs.readFileSync(
  path.join(__dirname, 'fixtures', 'drap-price', 'page-0002.html'),
  'utf8',
);

describe('parseDrapPricePage', () => {
  const page = parseDrapPricePage(fixture);

  it('reads the pager', () => {
    assert.equal(page.pageNo, 2);
    assert.equal(page.lastPage, 1114);
  });

  it('reads every row exactly as shown', () => {
    assert.equal(page.rows.length, 4);
    const azolive = page.rows[2];
    assert.equal(azolive.rowNo, 3);
    assert.equal(azolive.rawName, 'Azolive Tab 250 mg');
    assert.equal(azolive.rawComposition, 'Each tablet contains Azithromycin 250 mg');
    assert.equal(azolive.regNo, '038233');
    assert.equal(azolive.rawManufacturer, 'OLIVE LABORATORIES');
    assert.equal(azolive.licenceType, 'DML');
    assert.equal(azolive.licenceNo, '000524');
    assert.equal(azolive.rawCategory, 'Essential Drugs');
    assert.equal(azolive.rawPack, "06's");
    assert.equal(azolive.rawPrice, 'Rs 300.99');
    assert.equal(azolive.effectiveFrom, '30 Jun, 2026');
    assert.equal(azolive.sourceUrl, INDEX_URL);
  });

  it('keeps leading zeros and one row per pack', () => {
    assert.deepEqual(
      page.rows.map((r) => [r.regNo, r.rawPack]),
      [
        ['017467', "0.5ml x1's"],
        ['017467', "0.5ml x10's"],
        ['038233', "06's"],
        ['021742', '1'],
      ],
    );
  });

  it('stops when the table changes', () => {
    assert.throws(
      () => parseDrapPricePage(fixture.replace('Reg. Number', 'Registration')),
      StructureError,
    );
  });
});

describe('parseArgs', () => {
  it('reads a page range and ignores a leading --', () => {
    const a = parseArgs(['--', '--pages', '1-5', '--date', '2026-12-24']);
    assert.equal(a.from, 1);
    assert.equal(a.to, 5);
    assert.equal(a.date, '2026-12-24');
  });
  it('defaults to the whole index', () => {
    const a = parseArgs([]);
    assert.equal(a.from, 1);
    assert.equal(a.to, null);
  });
  it('rejects bad input', () => {
    assert.throws(() => parseArgs(['--pages', '5-1']));
    assert.throws(() => parseArgs(['--date', 'today']));
    assert.throws(() => parseArgs(['--nope']));
  });
});
