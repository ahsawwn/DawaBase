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
  parseComposition,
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

describe('composition patterns seen in the full DRAP crawl', () => {
  const g = (c: string, p = '') => extractGenerics(c, p);
  it('handles misspelled or glued "contains"', () => {
    assert.deepEqual(g('Each capsule conatins:Omeprazole ……………… 20mg').names, ['Omeprazole']);
    assert.deepEqual(g('Each Tablet ContainsMetronidazole 400 mg').names, ['Metronidazole']);
    assert.deepEqual(g('Each tablet containSalbutamol as Sulphate….2mg').names, ['Salbutamol']);
    assert.deepEqual(g('Each vial containssterile powder of Cefotaxime (as Sodium) … 1 g(USP Specification)').names, ['Cefotaxime']);
    assert.deepEqual(g('Lignocainecontains:Lignocaine HCl BP….2.00%').names, ['Lignocaine']);
    assert.deepEqual(g('EACH 5ML CONTAINS: ONDASETRON HYDROCHLORIDE........….4mg').names, ['Ondasetron']);
    assert.deepEqual(g('Each film coated tablet : SUMATRIPTAN SUCCINATE EQ. TO SUMATRIPTAN BASE………..50mg').names, ['Sumatriptan']);
    assert.deepEqual(g('Each fil coated tablet contains:- Olanzapine-----5mg (USP Specifications)').names, ['Olanzapine']);
  });
  it('takes the name after "eq. to"', () => {
    assert.deepEqual(g('Each Tablet contains:-Ciprofloxacin HCl eq to ciprofloxacin………250mg').names, ['Ciprofloxacin']);
    assert.deepEqual(g('Moxifloxacin ( HCl) Equivalent to Moxifloxacin base: 400 mg;').names, ['Moxifloxacin']);
    assert.deepEqual(g('Each Vial Contains:-Ceftriaxone Sodium eq. to Ceftriaxone …. 500mg').names, ['Ceftriaxone']);
  });
  it('drops salts, grades and "as …" clauses', () => {
    assert.deepEqual(g('Each 5ml conatins: Amoxicillin (as trihydrate)…250mg').names, ['Amoxicillin']);
    assert.deepEqual(g('Each Capsul Contains:- Doxycycline as Hyclate (USP)….100mg').names, ['Doxycycline']);
    assert.deepEqual(g('Each ml Contains:- Cyclopentolate HCL….1%').names, ['Cyclopentolate']);
    assert.deepEqual(g('Each Vial Contains:- Ceftriaxone as Sodium …250gm (USP Specification)').names, ['Ceftriaxone']);
  });
  it('finds combinations without separators', () => {
    assert.deepEqual(g('Each tablet contains:Glimepride .......... 2mgMetformin ....... 500mg'), {
      names: ['Glimepride', 'Metformin'],
      combination: true,
    });
    assert.equal(g('Lopinavir / Ritonavir 200/50mg').combination, true);
    assert.equal(g('Each tablet contains:Paracetamol USP………...500mgCodeine Phosphate USP….15mg').combination, true);
  });
  it('ignores a composition that repeats the product name', () => {
    assert.deepEqual(g('RIFADIN TABLETS 600 mgRifampicin………….…600mg', 'RIFADIN TABLETS 600 mg'), {
      names: ['Rifampicin'],
      combination: false,
    });
  });
  it('keeps the base strength over the salt strength', () => {
    const c = parseComposition('Amlodipine besylate 6.95mg as amlodipine base 5mg');
    assert.deepEqual(c.ingredients, [{ name: 'Amlodipine', strength: '5 mg' }]);
    const o = parseComposition('Omeprazole (as Enteric Coated Pellets 8.5%) ……………………………………......40mg');
    assert.deepEqual(o.ingredients, [{ name: 'Omeprazole', strength: '40 mg' }]);
  });
  it('reads a name written after its strength', () => {
    assert.deepEqual(parseComposition('each film coated tablet contain Moxifloxacin HCl eq to 400mg moxifloxacin').ingredients, [
      { name: 'Moxifloxacin', strength: '400 mg' },
    ]);
    assert.deepEqual(
      parseComposition('Each ml contains: 64.5mg of Chloroquine Phosphate (BP) eq. to 40mg of Chloroquine base').ingredients,
      [{ name: 'Chloroquine', strength: '40 mg' }],
    );
    assert.deepEqual(parseComposition('5 g vaginal cream contains:500 mg clotrimazole').ingredients, [
      { name: 'Clotrimazole', strength: '500 mg' },
    ]);
  });
  it('never reads a leader dot as a decimal point', () => {
    assert.deepEqual(findStrengths('Each Tablet Contains:- Moxifloxacin….400mg').map((x) => x.text), ['400 mg']);
    assert.deepEqual(findStrengths('Fluphenazine Decanoate…….25mg').map((x) => x.text), ['25 mg']);
    assert.deepEqual(findStrengths('Paracetamol (B.P)…....... 120mg').map((x) => x.text), ['120 mg']);
    assert.deepEqual(findStrengths('Entecavir 0.5mg').map((x) => x.text), ['0.5 mg']);
  });
  it('reads an ORS line as a combination', () => {
    const c = parseComposition('Each sachet contains:Sodium Chloride…1.3gm eq to. Sodium……37.5mmol & Chloride……..37.5mmol Potassium Chloride…0.75gm');
    assert.equal(c.combination, true);
  });
  it('reads more units and salt forms', () => {
    assert.deepEqual(findStrengths('Colistim Injection 4.5MIU').map((x) => x.text), ['4.5 MIU']);
    assert.deepEqual(findStrengths('Terbicore Cream 1%w/w').map((x) => x.text), ['1%']);
    assert.deepEqual(g('Each tablet Contains: Cetrizine 2HCl 5 mg').names, ['Cetrizine']);
    assert.deepEqual(g('Ondansetron HCl Dihydrate Tablet 8mg').names, ['Ondansetron']);
    assert.deepEqual(g('Each Capsule contains:Omeprazole enteric Coated pellets equ.to Omeprazole 20mg').names, ['Omeprazole']);
  });
  it('drops more salts and formulation words', () => {
    assert.deepEqual(g('Ampicillin sodium eq toAmpicillin 500mg').names, ['Ampicillin']);
    assert.deepEqual(g('Cefixime AsTrihydrate 400mg').names, ['Cefixime']);
    assert.deepEqual(g('Levofloxacin ashemihydrate 500mg').names, ['Levofloxacin']);
    assert.deepEqual(g('Chloroquine phosphate eq Chloroquine 250mg').names, ['Chloroquine']);
    assert.deepEqual(g('Omeprazole Enteric Coated pellets 20mg').names, ['Omeprazole']);
    assert.deepEqual(g('Clarithromycin Taste masked granules 125mg').names, ['Clarithromycin']);
    assert.deepEqual(g('Atorvastatin calcium 10mg').names, ['Atorvastatin']);
    assert.deepEqual(g('Calcium carbonate 500mg').names, ['Calcium carbonate']);
    assert.deepEqual(g('Vitamin 500mg').names, []);
  });
  it('keeps the first name when "eq. to" names something else', () => {
    const c = parseComposition('Colistimethate Sodium 2MIU eq. to 68mg Colistin base activity');
    assert.deepEqual(c.ingredients, [{ name: 'Colistimethate', strength: '2 MIU' }]);
    assert.equal(c.unread, 0);
  });
  it('flags lines it could not fully read', () => {
    const c = parseComposition('4.3% Dextrose with 0.18% Sodium Chloride Intravenous Infusion');
    assert.ok(c.unread > 0);
    assert.equal(parseComposition('Each capsule contains:Amoxicillin Trihydrate eq. to 500mg Amoxicillin Base.').unread, 0);
  });
  it('reads forms and brands written in other orders', () => {
    assert.equal(findForm('Abex Dry Powder Injection 250mg IM')?.form, 'INJECTION');
    assert.equal(findForm('Triaxonecit 250mg IM')?.form, 'INJECTION');
    assert.equal(findForm('Trupium Inh')?.form, 'INHALER');
    assert.equal(findForm('OSPAMOX GRANULES FOR ORAL SUSPENSION 250MG/5ML')?.form, 'SUSPENSION');
    assert.equal(extractBrand('Cap Alfazole'), 'Alfazole');
    assert.equal(extractBrand('Inj. New-Zone Injection 500mg IM'), 'New-Zone');
    assert.equal(extractBrand('Tablet Rezo-lid'), 'Rezo-lid');
    assert.equal(extractBrand('Abex Dry Powder Injection 250mg IM'), 'Abex');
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
    assert.equal(exportPackSize('10’s', 'CAPSULE'), '10 capsules');
    assert.equal(packCount('2x7&rsquo;s'), 7);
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
