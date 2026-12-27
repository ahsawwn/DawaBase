import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, it } from 'node:test';
import sharp from 'sharp';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dawabase-enrich-'));
process.env.CATALOG_DIR = tmp;

import { chooseGenericTexts, readTextRecords, saveGenericTexts, usableText, type TextRecord } from '../src/enrich';
import { brandSlug, downloadImage, isPlaceholderImage, toJpeg } from '../src/images';
import { brandKey, buildDrapIndex, formEnum, linkGeneric, matchBrand, strengthKey, type DrapRow } from '../src/matcher';
import { PoliteFetcher } from '../src/raw';
import {
  ENRICHMENT_SCHEMA,
  SCHEMA,
  openStaging,
  pagesSettled,
  recordPage,
  runUrls,
  setRunUrls,
  startRun,
  upsertEnrichmentRecord,
  type EnrichmentRecordInput,
} from '../src/staging';

const quiet = { log: () => {}, sleep: async () => {} };

describe('matcher keys', () => {
  it('normalizes brands and strengths', () => {
    assert.equal(brandKey('Panadol-Extra '), 'panadolextra');
    assert.equal(strengthKey('500mg'), '500mg');
    assert.equal(strengthKey('500 MG'), '500mg');
    assert.equal(strengthKey('100mg|5ml'), '100mg/5ml');
    assert.equal(strengthKey('100 mg/5 ml'), '100mg/5ml');
    assert.equal(strengthKey(null), '');
  });
  it('maps pharmacy form text to the enum', () => {
    assert.equal(formEnum('tablet'), 'TABLET');
    assert.equal(formEnum('Injection 4ml'), 'INJECTION');
    assert.equal(formEnum(null), null);
  });
});

describe('matchBrand', () => {
  const rows: DrapRow[] = [
    { regNo: '037633', brand: 'Quinoflox', strength: '750 mg', form: 'TABLET', manufacturer: 'Bosch Pharmaceuticals (Pvt) Ltd.' },
    { regNo: '015919', brand: 'Quinoflox', strength: '500 mg', form: 'TABLET', manufacturer: 'Bosch Pharmaceuticals (Pvt) Ltd.' },
    { regNo: '104090', brand: 'Quinoflox', strength: '250 mg/5 ml', form: 'SUSPENSION', manufacturer: 'Bosch Pharmaceuticals (Pvt) Ltd.' },
    // the same brand name registered by two companies
    { regNo: '000001', brand: 'Serve', strength: '200 mg', form: 'CAPSULE', manufacturer: 'Alpha Labs' },
    { regNo: '000002', brand: 'Serve', strength: '200 mg', form: 'CAPSULE', manufacturer: 'Beta Pharma' },
    // two packs of one registration are one candidate
    { regNo: '000003', brand: 'Pomex', strength: '100 mg/5 ml', form: 'SUSPENSION', manufacturer: 'Hizat Healthcare' },
    { regNo: '000003', brand: 'Pomex', strength: '100 mg/5 ml', form: 'SUSPENSION', manufacturer: 'Hizat Healthcare' },
  ];
  const index = buildDrapIndex(rows);

  it('matches brand + strength + form + manufacturer', () => {
    const m = matchBrand({ brand: 'QUINOFLOX', strength: '750mg', form: 'TABLET', manufacturer: 'BOSCH PHARMACEUTICALS' }, index);
    assert.equal(m.method, 'brand+strength+form+mf');
    assert.equal(m.regNo, '037633');
    assert.equal(m.score, 1);
  });
  it('accepts a different manufacturer spelling at a lower score', () => {
    const m = matchBrand({ brand: 'Quinoflox', strength: '750 mg', form: 'TABLET', manufacturer: 'Unknown Co' }, index);
    assert.equal(m.method, 'brand+strength+form');
    assert.equal(m.regNo, '037633');
  });
  it('falls back to brand + strength when the form differs', () => {
    const m = matchBrand({ brand: 'Quinoflox', strength: '250mg|5ml', form: 'SYRUP', manufacturer: null }, index);
    assert.equal(m.method, 'brand+strength');
    assert.equal(m.regNo, '104090');
  });
  it('counts packs of one registration once', () => {
    const m = matchBrand({ brand: 'Pomex', strength: '100mg|5ml', form: 'SUSPENSION', manufacturer: 'Hizat' }, index);
    assert.equal(m.method, 'brand+strength+form+mf');
    assert.equal(m.regNo, '000003');
  });
  it('breaks a tie by the closest manufacturer', () => {
    const m = matchBrand({ brand: 'Serve', strength: '200 mg', form: 'CAPSULE', manufacturer: 'Beta Pharmaceuticals' }, index);
    assert.equal(m.regNo, '000002');
    assert.equal(m.reason, null); // first word "beta" decides at the strictest level
  });
  it('reports a tie it cannot break as ambiguous', () => {
    const m = matchBrand({ brand: 'Serve', strength: '200 mg', form: 'CAPSULE', manufacturer: null }, index);
    assert.equal(m.method, 'ambiguous');
    assert.equal(m.regNo, null);
    assert.deepEqual(m.candidates.sort(), ['000001', '000002']);
  });
  it('leaves unknown brands and strengths unmatched', () => {
    assert.equal(matchBrand({ brand: 'Tenormin', strength: '100mg', form: 'TABLET', manufacturer: null }, index).reason, 'brand not in DRAP');
    assert.equal(matchBrand({ brand: 'Quinoflox', strength: '1 g', form: 'TABLET', manufacturer: null }, index).method, 'unmatched');
    assert.equal(matchBrand({ brand: 'Quinoflox', strength: null, form: 'TABLET', manufacturer: null }, index).reason, 'no strength');
  });
});

describe('linkGeneric', () => {
  const existing = ['Ciprofloxacin', 'Diclofenac', 'Domperidone', 'Amlodipine', 'Cefixime'];
  it('links single ingredients, dropping salts', () => {
    assert.deepEqual(linkGeneric('Ciprofloxacin HCl', existing), { method: 'exact', generic: 'Ciprofloxacin' });
    assert.deepEqual(linkGeneric('Diclofenac Sodium', existing), { method: 'exact', generic: 'Diclofenac' });
    assert.deepEqual(linkGeneric('Amlodipine Besylate', existing), { method: 'exact', generic: 'Amlodipine' });
    assert.deepEqual(linkGeneric('cefixime', existing), { method: 'exact', generic: 'Cefixime' });
  });
  it('keeps a salt that the DawaBase name has, and drops a route word', () => {
    const withSalt = [...existing, 'Tamsulosin HCl', 'Isotretinoin', 'Diclofenac Sodium'];
    assert.deepEqual(linkGeneric('Tamsulosin HCl', withSalt), { method: 'exact', generic: 'Tamsulosin HCl' });
    // the base name wins over a salt-named duplicate
    assert.deepEqual(linkGeneric('Diclofenac Sodium', withSalt), { method: 'exact', generic: 'Diclofenac' });
    assert.deepEqual(linkGeneric('Isotretinoin Oral', withSalt), { method: 'exact', generic: 'Isotretinoin' });
  });
  it('links close spellings', () => {
    assert.deepEqual(linkGeneric('Domeperidone Maleate', existing), { method: 'spelling', generic: 'Domperidone' });
  });
  it('never links combinations or creates generics', () => {
    assert.equal(linkGeneric('Piperacillin , Tazobactam', existing).method, 'combination');
    assert.equal(linkGeneric('Imipenem / Cilastatin', existing).method, 'combination');
    assert.equal(linkGeneric('Paracetamol + Caffeine', existing).method, 'combination');
    assert.deepEqual(linkGeneric('Hypromellose', existing), { method: 'unmatched', generic: null });
    assert.deepEqual(linkGeneric(null, existing), { method: 'unmatched', generic: null });
  });
});

describe('images', () => {
  it('recognizes placeholder URLs', () => {
    assert.equal(isPlaceholderImage('https://product.dawaai.pk/800/.webp'), true);
    assert.equal(isPlaceholderImage(null), true);
    assert.equal(isPlaceholderImage('not a url'), true);
    assert.equal(isPlaceholderImage('https://product.dawaai.pk/800/iciten31_1663154981_2.webp'), false);
    assert.equal(isPlaceholderImage('https://dvago-assets.s3.ap-southeast-1.amazonaws.com/dvago-products-images/quinoflox-tablets-750mg.webp'), false);
  });
  it('slugs brands', () => {
    assert.equal(brandSlug('Panadol Extra 500'), 'panadol-extra-500');
    assert.equal(brandSlug(' Emjard-M XR '), 'emjard-m-xr');
    assert.equal(brandSlug(null), 'unknown');
  });
  it('resizes to at most 800 px as JPEG, never enlarging', async () => {
    const big = await sharp({ create: { width: 1600, height: 900, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer();
    const meta = await sharp(await toJpeg(big)).metadata();
    assert.equal(meta.format, 'jpeg');
    assert.equal(meta.width, 800);
    assert.equal(meta.height, 450);
    const small = await sharp({ create: { width: 300, height: 200, channels: 3, background: '#ff0000' } }).webp().toBuffer();
    assert.equal((await sharp(await toJpeg(small)).metadata()).width, 300);
  });

  it('downloads once per URL, shares files by sha1, records a 403 as a failed image', async () => {
    const db = openStaging(':memory:');
    const png = await sharp({ create: { width: 10, height: 10, channels: 3, background: '#00ff00' } }).png().toBuffer();
    let calls = 0;
    const fetchImpl = (async (input: string | URL | Request) => {
      calls++;
      const u = String(input);
      if (u.endsWith('/blocked.png')) return new Response('no', { status: 403 });
      if (u.endsWith('/missing.png')) return new Response('no', { status: 404 });
      if (u.endsWith('/text.png')) return new Response('<html>', { status: 200 });
      return new Response(png, { status: 200, headers: { 'content-type': 'image/png' } });
    }) as typeof fetch;
    const f = new PoliteFetcher({ ...quiet, fetchImpl });
    const base = { source: 'dvago', brand: 'Quinoflox', recordId: null, medicineId: null };

    const a = await downloadImage(db, f, { ...base, url: 'https://img.example/a.png' });
    assert.equal(a.status, 'saved');
    assert.match(a.localPath!, /^images\/dvago\/quinoflox\/[0-9a-f]{40}\.jpg$/);
    assert.ok(fs.existsSync(path.join(tmp, a.localPath!)));

    const again = await downloadImage(db, f, { ...base, url: 'https://img.example/a.png' });
    assert.equal(again.status, 'already');
    const dup = await downloadImage(db, f, { ...base, brand: 'Other', url: 'https://img.example/b.png' });
    assert.equal(dup.status, 'duplicate');
    assert.equal(dup.localPath, a.localPath);
    assert.equal(calls, 2);

    assert.equal((await downloadImage(db, f, { ...base, url: 'https://product.dawaai.pk/800/.webp' })).status, 'placeholder');
    assert.equal(calls, 2);
    assert.equal((await downloadImage(db, f, { ...base, url: 'https://img.example/missing.png' })).error, 'HTTP 404');
    assert.match((await downloadImage(db, f, { ...base, url: 'https://img.example/text.png' })).error!, /^not an image/);
    const blocked = await downloadImage(db, f, { ...base, url: 'https://img.example/blocked.png' });
    assert.deepEqual([blocked.status, blocked.error], ['failed', 'HTTP 403']);
    const before = calls;
    assert.equal((await downloadImage(db, f, { ...base, url: 'https://img.example/blocked.png' })).status, 'failed');
    assert.equal(calls, before); // a failed URL is never retried
  });
});

describe('PoliteFetcher.getBytes', () => {
  it('returns the bytes and content type', async () => {
    const bytes = Buffer.from([1, 2, 3, 250]);
    const f = new PoliteFetcher({ ...quiet, fetchImpl: (async () => new Response(bytes, { status: 200, headers: { 'content-type': 'image/webp' } })) as typeof fetch });
    const r = await f.getBytes('https://img.example/x.webp');
    assert.deepEqual([...r.body], [1, 2, 3, 250]);
    assert.equal(r.contentType, 'image/webp');
  });
});

const record = (pageNo: number, over: Partial<EnrichmentRecordInput> = {}): EnrichmentRecordInput => ({
  pageNo,
  source: 'dawaai',
  sourceRecordId: String(pageNo),
  sourceUrl: `https://dawaai.pk/medicine/x-${pageNo}.html`,
  rawJson: { pageNo },
  productType: 'Drug',
  name: 'X',
  title: 'X 1mg tablet',
  generic: 'Cefixime',
  manufacturer: 'Y',
  strength: '1mg',
  dosageForm: 'tablet',
  price: '1.00',
  indications: null,
  sideEffects: null,
  imageUrl: null,
  ...over,
});

describe('enrichment staging', () => {
  it('upgrades a Phase 14 staging.db in place', () => {
    const file = path.join(tmp, 'old.db');
    const old = new DatabaseSync(file);
    old.exec(SCHEMA);
    old.close();
    const db = openStaging(file);
    const tables = (db.prepare(`SELECT name FROM sqlite_master WHERE type = 'table'`).all() as Array<{ name: string }>).map((r) => r.name);
    for (const t of ['enrichment_urls', 'enrichment_records', 'enrichment_conflicts', 'image_downloads', 'generic_texts']) {
      assert.ok(tables.includes(t), t);
    }
    db.exec(ENRICHMENT_SCHEMA); // idempotent
    db.close();
  });

  it('lets a second process wait for the write lock', () => {
    const file = path.join(tmp, 'shared.db');
    const a = openStaging(file);
    const b = openStaging(file);
    assert.equal((b.prepare('PRAGMA busy_timeout').get() as { timeout: number }).timeout, 30000);
    a.exec('BEGIN IMMEDIATE');
    a.exec('COMMIT');
    startRun(b, 'dvago', '2026-12-24');
    a.close();
    b.close();
  });

  it('freezes the URL list of a run and tracks settled pages', () => {
    const db = openStaging(':memory:');
    const run = startRun(db, 'dawaai', '2026-12-24');
    assert.deepEqual(setRunUrls(db, run.id, ['u1', 'u2', 'u3']), ['u1', 'u2', 'u3']);
    assert.deepEqual(setRunUrls(db, run.id, ['other']), ['u1', 'u2', 'u3']);
    assert.deepEqual(runUrls(db, run.id), ['u1', 'u2', 'u3']);
    const page = { url: 'u', bytes: null, sha256: null, path: null, rows: null };
    recordPage(db, run.id, { ...page, pageNo: 1, status: 200, error: null });
    recordPage(db, run.id, { ...page, pageNo: 2, status: 404, error: null });
    recordPage(db, run.id, { ...page, pageNo: 3, status: null, error: 'timeout' });
    recordPage(db, run.id, { ...page, pageNo: 4, status: 200, error: 'dead-page' });
    assert.deepEqual([...pagesSettled(db, run.id)].sort(), [1, 2, 4]);
  });

  it('replaces a record when its page is parsed again', () => {
    const db = openStaging(':memory:');
    const run = startRun(db, 'dawaai', '2026-12-24');
    const id = upsertEnrichmentRecord(db, run.id, record(7));
    const id2 = upsertEnrichmentRecord(db, run.id, record(7, { name: 'Renamed' }));
    assert.equal(id2, id);
    const rows = db.prepare('SELECT name FROM enrichment_records').all() as Array<{ name: string }>;
    assert.deepEqual(rows.map((r) => r.name), ['Renamed']);
  });
});

describe('chooseGenericTexts', () => {
  const t = (id: number, source: string, genericId: number, ind: string | null, se: string | null = null): TextRecord => ({
    id,
    source,
    sourceUrl: `https://${source}.example/${id}`,
    genericId,
    genericName: `G${genericId}`,
    indications: ind,
    sideEffects: se,
  });

  it('ignores placeholder text', () => {
    assert.equal(usableText(' N/A '), null);
    assert.equal(usableText('-'), null);
    assert.equal(usableText('  Hypertension and angina.  '), 'Hypertension and angina.');
  });

  it('lets DVAGO fill side effects where Dawaai has only its stock "no known side effects" text', () => {
    const stock =
      'This medicine has no known side effects. However if you do experience any unusual side effects please make sure to consult your doctor.';
    assert.equal(usableText(stock), null);
    const { choices } = chooseGenericTexts([
      t(1, 'dawaai', 7, 'Relief of muscle pain.', stock),
      t(2, 'dvago', 7, null, 'Thrombocytopaenia, anaphylaxis.'),
    ]);
    const se = choices.find((c) => c.field === 'side_effects')!;
    assert.equal(se.source, 'dvago');
    assert.equal(se.value, 'Thrombocytopaenia, anaphylaxis.');
  });

  it('takes the most common text of the first source, and logs the rest', () => {
    const { choices, conflicts } = chooseGenericTexts([
      t(1, 'dawaai', 10, 'Used for infections of the urinary tract.'),
      t(2, 'dawaai', 10, 'Treats bacterial infections in adults.'),
      t(3, 'dawaai', 10, 'treats bacterial  infections in adults'),
      t(4, 'dvago', 10, 'Lower respiratory tract infections.', 'Nausea, diarrhoea, headache.'),
    ]);
    const ind = choices.find((c) => c.field === 'indications')!;
    assert.equal(ind.source, 'dawaai');
    assert.equal(ind.value, 'Treats bacterial infections in adults.');
    assert.equal(ind.recordId, 2);
    assert.equal(ind.support, 2);
    assert.equal(ind.variants, 2);
    // DVAGO fills a field Dawaai doesn't have
    const se = choices.find((c) => c.field === 'side_effects')!;
    assert.equal(se.source, 'dvago');
    assert.equal(se.value, 'Nausea, diarrhoea, headache.');
    assert.deepEqual(
      conflicts.map((c) => [c.kind, c.recordId]).sort(),
      [['source-disagree', 4], ['text-variant', 1]],
    );
  });

  it('breaks a tie by the earliest record and keeps generics apart', () => {
    const { choices } = chooseGenericTexts([
      t(9, 'dawaai', 1, 'Second text for generic one.'),
      t(5, 'dawaai', 1, 'First text for generic one.'),
      t(6, 'dvago', 2, 'Only text for generic two.'),
    ]);
    assert.deepEqual(
      choices.map((c) => [c.genericId, c.recordId, c.source]),
      [[1, 5, 'dawaai'], [2, 6, 'dvago']],
    );
  });

  it('saves the decision and replaces the previous one', () => {
    const db = openStaging(':memory:');
    const run = startRun(db, 'dawaai', '2026-12-24');
    const a = upsertEnrichmentRecord(db, run.id, record(1, { indications: 'Bacterial infections of the chest.' }));
    const b = upsertEnrichmentRecord(db, run.id, record(2, { indications: 'Infections of the urinary tract.' }));
    db.prepare(`UPDATE enrichment_records SET matched_generic_id = 3, matched_generic = 'Cefixime'`).run();
    for (let i = 0; i < 2; i++) {
      const { choices, conflicts } = chooseGenericTexts(readTextRecords(db));
      saveGenericTexts(db, choices, conflicts);
    }
    const saved = db.prepare('SELECT generic_id, field, record_id FROM generic_texts').all() as Array<Record<string, unknown>>;
    assert.deepEqual(saved.map((r) => ({ ...r })), [{ generic_id: 3, field: 'indications', record_id: a }]);
    const c = db.prepare('SELECT kind, record_id FROM enrichment_conflicts').all() as Array<Record<string, unknown>>;
    assert.deepEqual(c.map((r) => ({ ...r })), [{ kind: 'text-variant', record_id: b }]);
  });
});
