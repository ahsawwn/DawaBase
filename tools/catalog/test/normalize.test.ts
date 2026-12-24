import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  displayCase,
  exportPackSize,
  extractBrand,
  extractGenerics,
  findDoseStrengths,
  findForm,
  findStrengths,
  manufacturerKey,
  matchGeneric,
  normalizeDrapRow,
  packCount,
  parseEffectiveDate,
  parsePrice,
  splitManufacturer,
} from '../src/normalize';

// Rows below are copied from the DRAP price index, pages 1-2, fetched 2026-12-24.

describe('price and date', () => {
  it('parses rupee prices', () => {
    assert.equal(parsePrice('Rs 1,354,005.54'), '1354005.54');
    assert.equal(parsePrice('Rs 300.99'), '300.99');
    assert.equal(parsePrice('Rs 1,337.00'), '1337.00');
    assert.equal(parsePrice('Rs 12.5'), '12.50');
    assert.equal(parsePrice('Rs 80'), '80.00');
    assert.equal(parsePrice(''), null);
    assert.equal(parsePrice('N/A'), null);
  });
  it('parses effective dates', () => {
    assert.equal(parseEffectiveDate('23 Jul, 2026'), '2026-07-23');
    assert.equal(parseEffectiveDate('01 Jul, 2024'), '2024-07-01');
    assert.equal(parseEffectiveDate('soon'), null);
  });
});

describe('manufacturer', () => {
  it('splits the licence line', () => {
    assert.deepEqual(splitManufacturer('OLIVE LABORATORIES', 'DML: 000524'), {
      name: 'OLIVE LABORATORIES',
      licenceType: 'DML',
      licenceNo: '000524',
    });
    assert.deepEqual(splitManufacturer('Hakimsons (Impex) (Pvt.) Ltd. DSL: 030'), {
      name: 'Hakimsons (Impex) (Pvt.) Ltd.',
      licenceType: 'DSL',
      licenceNo: '030',
    });
    assert.deepEqual(splitManufacturer('AJM Pharma Pvt Ltd', ''), {
      name: 'AJM Pharma Pvt Ltd',
      licenceType: null,
      licenceNo: null,
    });
  });
  it('compares names without legal suffixes', () => {
    assert.equal(
      manufacturerKey('Amson Vaccines & Pharma (Pvt.) Ltd.'),
      manufacturerKey('Amson Vaccines and Pharma Pvt Ltd'),
    );
    assert.equal(manufacturerKey('Highnoon Laboratories Ltd'), 'highnoon laboratories');
    assert.notEqual(manufacturerKey('Getz Pharma'), manufacturerKey('Getz Pharma Research'));
  });
  it('title-cases only all-caps names', () => {
    assert.equal(displayCase('OLIVE LABORATORIES'), 'Olive Laboratories');
    assert.equal(displayCase('HOSPITAL SERVICES & SALES'), 'Hospital Services & Sales');
    assert.equal(displayCase('AGP LIMITED'), 'AGP Limited');
    assert.equal(displayCase('Wilson\'s Pharmaceuticals'), "Wilson's Pharmaceuticals");
    assert.equal(displayCase('AJM Pharma Pvt Ltd'), 'AJM Pharma Pvt Ltd');
  });
});

describe('strength and form', () => {
  it('formats strengths like existing rows', () => {
    assert.deepEqual(findStrengths('Azolive Tab 250 mg').map((s) => s.text), ['250 mg']);
    assert.deepEqual(findStrengths('Gliclazide80mg').map((s) => s.text), ['80 mg']);
    assert.deepEqual(findStrengths('Equirab 1000 IU/5 ml').map((s) => s.text), ['1000 IU/5 ml']);
    assert.deepEqual(findStrengths('Syrup 250mg/5ml').map((s) => s.text), ['250 mg/5 ml']);
    assert.deepEqual(findStrengths('Cream 1 %').map((s) => s.text), ['1%']);
    assert.deepEqual(findStrengths('Titan Inj. IM IV Ceftriaxone 2gm').map((s) => s.text), ['2 g']);
    assert.deepEqual(findStrengths('Budeform 100 HFA inhaler'), []);
  });
  it('does not take a dose volume as the strength', () => {
    assert.deepEqual(findDoseStrengths('REVAC B+ 0.5ml').map((s) => s.text), []);
    assert.deepEqual(findDoseStrengths('Linezolid 200mg x 100ml').map((s) => s.text), ['200 mg']);
    assert.deepEqual(findDoseStrengths('Syrup 250mg/5ml').map((s) => s.text), ['250 mg/5 ml']);
  });
  it('finds the dosage form', () => {
    assert.equal(findForm('Azolive Tab 250 mg')?.form, 'TABLET');
    assert.equal(findForm('Titan Inj. IM IV Ceftriaxone 500mg')?.form, 'INJECTION');
    assert.equal(findForm('Mep-Med infusion 40 mg')?.form, 'INFUSION');
    assert.equal(findForm('Budeform 100 HFA inhaler')?.form, 'INHALER');
    assert.equal(findForm('Prevenar 13V Suspension for Injection')?.form, 'INJECTION');
    assert.equal(findForm('Dry Powder for Oral Suspension')?.form, 'SUSPENSION');
    assert.equal(findForm('Snake Venom AntiSerum'), null);
  });
});

describe('brand', () => {
  it('cuts the brand before strength and form', () => {
    assert.equal(extractBrand('Azolive Tab 250 mg'), 'Azolive');
    assert.equal(extractBrand('Titan Inj. IM IV'), 'Titan');
    assert.equal(extractBrand('Foracort 100 mcg HFA inhaler'), 'Foracort');
    assert.equal(extractBrand('ENOX INJECTION 60mg(Cont./Toll Mfg. With Scotmann)(As per SRO229)'), 'Enox');
    assert.equal(extractBrand('HexaximSuspension for Injection'), 'Hexaxim');
    assert.equal(extractBrand('Cytarabine Injection 100 mg'), 'Cytarabine');
    assert.equal(extractBrand('250 mg Tablet'), null);
  });
});

describe('generic', () => {
  it('reads single ingredients', () => {
    assert.deepEqual(extractGenerics('Each tablet contains Azithromycin 250 mg'), {
      names: ['Azithromycin'],
      combination: false,
    });
    assert.deepEqual(extractGenerics('Budesonide 100 mcg '), {
      names: ['Budesonide'],
      combination: false,
    });
    assert.deepEqual(extractGenerics('Enoxaparin Sodium 20mg/0.2ml').names, ['Enoxaparin']);
    assert.deepEqual(extractGenerics('Each vial contains: Omeprazole 40 mg').names, ['Omeprazole']);
    assert.deepEqual(
      extractGenerics('Each film coated tablet contains ( Azythromycine as dihydrate 500mg) USP spces').names,
      ['Azythromycine'],
    );
  });
  it('prefers the base over the salt', () => {
    assert.deepEqual(
      extractGenerics('Amlodipine besylate 6.95mg as amlodipine base 5mg').names,
      ['Amlodipine'],
    );
  });
  it('marks combinations', () => {
    const g = extractGenerics('Formoterol Fumarate 6mcg+ Budesonide 100 mcg');
    assert.equal(g.combination, true);
    assert.deepEqual(g.names, ['Formoterol', 'Budesonide']);
  });
  it('gives up on long free text', () => {
    assert.deepEqual(
      extractGenerics(
        'Each single 0.5ml dose of vaccine contains:Yellow fever virus no less than 1,000 LD50 or 1,600 PFU',
      ).names.length <= 1,
      true,
    );
    assert.deepEqual(extractGenerics('').names, []);
    assert.deepEqual(extractGenerics('Each ml contains:Purified HBs Antigen…20mcg/10mcg').names, []);
    assert.deepEqual(
      extractGenerics('One dose of 0.5ml contains:Poliovirus type 1, Mahoney strain (inactivated) 40 DU').names,
      [],
    );
    assert.deepEqual(extractGenerics('Ipratropium bromide 20 mcg').names, ['Ipratropium']);
  });
  it('reuses existing generic names', () => {
    const existing = ['Azithromycin', 'Amoxicillin', 'Losartan'];
    assert.deepEqual(matchGeneric('azithromycin', existing), { name: 'Azithromycin', method: 'exact' });
    assert.deepEqual(matchGeneric('Azythromycine', existing), { name: 'Azithromycin', method: 'spelling' });
    assert.deepEqual(matchGeneric('Amoxycillin', existing), { name: 'Amoxicillin', method: 'spelling' });
    assert.deepEqual(matchGeneric('Cytarabine', existing), { name: 'Cytarabine', method: 'new' });
  });
});

describe('pack size', () => {
  it('counts units for choosing between packs', () => {
    assert.equal(packCount("06's"), 6);
    assert.equal(packCount('1x6'), 6);
    assert.equal(packCount("0.5ml x10's"), 10);
    assert.equal(packCount('(1X50)Vial'), 50);
    assert.equal(packCount('10 tablets'), 10);
    assert.equal(packCount('1'), 1);
    assert.equal(packCount('0.5 ml vial'), null);
  });
  it('follows the curation guide for tablets and capsules', () => {
    assert.equal(exportPackSize("06's", 'TABLET'), '6 tablets');
    assert.equal(exportPackSize("20's", 'CAPSULE'), '20 capsules');
    assert.equal(exportPackSize("0.5ml x 10's", 'INJECTION'), "0.5ml x 10's");
    assert.equal(exportPackSize('1', 'INHALER'), '1');
    assert.equal(exportPackSize('', 'TABLET'), null);
  });
});

describe('normalizeDrapRow', () => {
  it('HIGH: everything in the name and composition', () => {
    const n = normalizeDrapRow(
      {
        rawName: 'Azolive Tab 250 mg',
        rawComposition: 'Each tablet contains Azithromycin 250 mg',
        rawManufacturer: 'OLIVE LABORATORIES',
        licenceType: 'DML',
        rawPack: "06's",
        rawPrice: 'Rs 300.99',
        regNo: '038233',
        effectiveFrom: '30 Jun, 2026',
      },
      ['Azithromycin'],
    );
    assert.equal(n.confidence, 'HIGH');
    assert.equal(n.brand, 'Azolive');
    assert.equal(n.strength, '250 mg');
    assert.equal(n.dosageFormEnum, 'TABLET');
    assert.deepEqual(n.genericNames, ['Azithromycin']);
    assert.equal(n.manufacturer, 'Olive Laboratories');
    assert.equal(n.packSize, '6 tablets');
    assert.equal(n.packCount, 6);
    assert.equal(n.pricePkr, '300.99');
    assert.equal(n.regNo, '038233');
    assert.equal(n.effectiveFrom, '2026-06-30');
  });
  it('MEDIUM: strength only in the composition', () => {
    const n = normalizeDrapRow({
      rawName: 'Budeform 100 HFA inhaler',
      rawComposition: 'Budesonide 100 mcg ',
      rawManufacturer: 'Highnoon Laboratories Ltd',
      licenceType: 'DML',
      rawPack: '1',
      rawPrice: 'Rs 1,002.97',
      regNo: '072588',
      effectiveFrom: '27 Jul, 2026',
    });
    assert.equal(n.confidence, 'MEDIUM');
    assert.equal(n.brand, 'Budeform');
    assert.equal(n.strength, '100 mcg');
    assert.equal(n.dosageFormEnum, 'INHALER');
    assert.deepEqual(n.genericNames, ['Budesonide']);
  });
  it('LOW: no form or strength', () => {
    const n = normalizeDrapRow({
      rawName: 'Snake Venom AntiSerum',
      rawComposition: 'Snake Venom AntiSerum',
      rawManufacturer: 'Hakimsons (Impex) (Pvt.) Ltd.',
      licenceType: 'DSL',
      rawPack: "(1's pack)",
      rawPrice: 'Rs 3,257.96',
      regNo: '053882',
      effectiveFrom: '23 Jul, 2026',
    });
    assert.equal(n.confidence, 'LOW');
    assert.equal(n.dosageFormEnum, 'OTHER');
    assert.ok(n.notes.includes('unknown dosage form'));
    assert.ok(n.notes.includes('no strength'));
  });
  it('flags combinations', () => {
    const n = normalizeDrapRow({
      rawName: 'Foracort 100 mcg HFA inhaler',
      rawComposition: 'Formoterol Fumarate 6mcg+ Budesonide 100 mcg',
      rawManufacturer: 'Highnoon Laboratories Ltd',
      licenceType: 'DML',
      rawPack: '1',
      rawPrice: 'Rs 1,075.28',
      regNo: '072586',
      effectiveFrom: '27 Jul, 2026',
    });
    assert.equal(n.combination, true);
    assert.deepEqual(n.genericNames, ['Formoterol', 'Budesonide']);
  });
});
