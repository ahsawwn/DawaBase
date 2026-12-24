import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { dvagoSlug, dvagoText, flightPayload, parseDvagoPage, parseDvagoTitle } from '../src/sources/dvago';

const URL = 'https://www.dvago.pk/p/quinoflox-tablets-750mg';
const fixture = fs.readFileSync(path.join(__dirname, 'fixtures', 'dvago', 'quinoflox-tablets-750mg.html'), 'utf8');
const push = (s: string) => `<script>self.__next_f.push([1,${JSON.stringify(s)}])</script>`;

describe('DVAGO URLs and payload', () => {
  it('reads the slug of /p/ URLs only', () => {
    assert.equal(dvagoSlug(URL), 'quinoflox-tablets-750mg');
    assert.equal(dvagoSlug('https://www.dvago.pk/cat/medicine'), null);
    assert.equal(dvagoSlug('https://www.dvago.pk/p/x?y=1'), null);
  });
  it('joins the flight payload chunks', () => {
    assert.equal(flightPayload(push('{"a":') + push('1}') + '<script>self.__next_f.push([0])</script>'), '{"a":1}');
  });
});

describe('parseDvagoTitle', () => {
  it('splits brand, strength and form', () => {
    assert.deepEqual(parseDvagoTitle('Quinoflox Tablets 750mg (1 Box = 2 Strips) (1 Strip = 5 Tablets)'), { brand: 'Quinoflox', strength: '750 mg', form: 'TABLET' });
    assert.deepEqual(parseDvagoTitle('Fortazim Im/Iv Injection 0.5g (1 Box = 1 Injection)'), { brand: 'Fortazim', strength: '0.5 g', form: 'INJECTION' });
    assert.deepEqual(parseDvagoTitle('Menop Sachets 2g (1 Box = 7 Sachets)'), { brand: 'Menop', strength: '2 g', form: 'SACHET' });
    assert.deepEqual(parseDvagoTitle('Visdom Suspension 120 ml'), { brand: 'Visdom', strength: null, form: 'SUSPENSION' });
  });
});

describe('dvagoText', () => {
  it('turns space runs and bullets into lines, keeping the words', () => {
    assert.equal(dvagoText('It is used to treat :          • Lower RTI• UTI  •  '), 'It is used to treat :\n• Lower RTI\n• UTI');
    assert.equal(dvagoText(''), null);
    assert.equal(dvagoText(undefined), null);
  });
});

describe('parseDvagoPage', () => {
  it('reads the product row and the usage and safety text', () => {
    const r = parseDvagoPage(URL, fixture);
    assert.equal(r.kind, 'product');
    if (r.kind !== 'product') return;
    const { rawJson, ...rec } = r.record;
    assert.ok(rawJson);
    assert.deepEqual(rec, {
      sourceRecordId: '1',
      productType: 'Medicine',
      name: 'Quinoflox',
      title: 'Quinoflox Tablets 750mg (1 Box = 2 Strips) (1 Strip = 5 Tablets)',
      generic: 'Ciprofloxacin HCl',
      manufacturer: 'BOSCH PHARMACEUTICALS',
      strength: '750 mg',
      dosageForm: 'TABLET',
      price: null, // shown as Rs. 0.00: out of stock
      indications:
        'It is used to treat :\n• Lower respiratory tract infections due to Gram-negative bacteria\n• Acute exacerbation of chronic sinusitis especially if these are caused by Gram-negative bacteria\n• Urinary tract infections\n• Genital tract infections',
      sideEffects:
        'Nausea, Diarrhoea , Mycotic superinfections, Eosinophilia, Anorexia, Psychomotor hyperactivity / agitation, Headache, Dizziness, Sleep disorders, Taste disorders, Vomiting, Gastrointestinal and abdominal pains, Dyspepsia, Flatulence, Increase in transaminases, Increased bilirubin, Rash, Pruritus, Urticaria, Musculoskeletal pain (e.g. extremity pain, back pain, chest pain), Arthralgia, Renal impairment, Asthenia, Fever, Increase in blood alkaline phosphatase.',
      imageUrl: 'https://dvago-assets.s3.ap-southeast-1.amazonaws.com/dvago-products-images/quinoflox-tablets-750mg.webp',
    });
  });
  it('keeps a price above zero', () => {
    const html = push('{"Data":[{"Slug":"x-1","Title":"X Tablets 5mg","Price":"120.50","Category":"Medicine"}]}');
    const r = parseDvagoPage('https://www.dvago.pk/p/x-1', html);
    assert.equal(r.kind === 'product' && r.record.price, '120.50');
    assert.equal(r.kind === 'product' && r.record.indications, null);
  });
  it('ignores other products on the page and calls a page without its own row dead', () => {
    const other = push('{"Data":[{"Slug":"other-product","Title":"Other Tablets 5mg"}]}');
    assert.deepEqual(parseDvagoPage(URL, other), { kind: 'dead', reason: 'no product row for this slug' });
    assert.deepEqual(parseDvagoPage(URL, '<html><title>DVAGO</title></html>'), { kind: 'dead', reason: 'no product row for this slug' });
  });
});
