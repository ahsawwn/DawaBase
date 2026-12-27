import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dawabase-dawaai-'));
process.env.CATALOG_DIR = tmp;

import { dawaaiProductUrl, dawaaiProductUrls, parseDawaaiPage } from '../src/sources/dawaai';
import { crawl, parseCrawlArgs, sitemapLocs, type PharmacySource } from '../src/sources/pharmacy';
import { PoliteFetcher } from '../src/raw';
import { openStaging } from '../src/staging';

const fixture = fs.readFileSync(path.join(__dirname, 'fixtures', 'dawaai', 'tenormin-31.html'), 'utf8');
const URL31 = 'https://dawaai.pk/medicine/Tenormin-Tablet100-31.html';

describe('Dawaai discovery', () => {
  it('cleans sitemap URLs to one per product id', () => {
    assert.deepEqual(dawaaiProductUrl('https://dawaai.pk/medicine/sactum-26014.html?source=Alternate%20Medicine%20block'), {
      url: 'https://dawaai.pk/medicine/sactum-26014.html',
      id: '26014',
    });
    assert.equal(dawaaiProductUrl('https://dawaai.pk/medicine/mixel-3-25593.htmlmixel-3-25593.html')?.url, 'https://dawaai.pk/medicine/mixel-3-25593.html');
    assert.equal(dawaaiProductUrl('https://dawaai.pk/otc/some-thing-123.html'), null);
    assert.equal(dawaaiProductUrl('https://dawaai.pk/-47093.html'), null);
    assert.deepEqual(
      dawaaiProductUrls([
        ['https://dawaai.pk/medicine/zocor-10mg-594.html', 'https://dawaai.pk/brands/x'],
        ['https://dawaai.pk/medicine/Zocor-Tablet10-594.html', 'https://dawaai.pk/medicine/a-1.html'],
      ]),
      ['https://dawaai.pk/medicine/zocor-10mg-594.html', 'https://dawaai.pk/medicine/a-1.html'],
    );
  });
  it('reads <loc> values', () => {
    assert.deepEqual(sitemapLocs('<url><loc> https://a.example/x?a=1&amp;b=2 </loc></url><url><loc>https://a.example/y</loc></url>'), [
      'https://a.example/x?a=1&b=2',
      'https://a.example/y',
    ]);
  });
});

describe('parseDawaaiPage', () => {
  it('reads the Drug and Product JSON-LD and the clinical sections', () => {
    const r = parseDawaaiPage(URL31, fixture);
    assert.equal(r.kind, 'product');
    if (r.kind !== 'product') return;
    const { rawJson, ...rec } = r.record;
    assert.ok(rawJson);
    assert.deepEqual(rec, {
      sourceRecordId: '31',
      productType: 'Drug',
      name: 'Tenormin',
      title: "Tenormin 100mg tablet 21's",
      generic: 'Atenolol',
      manufacturer: 'ICI Pakistan Limited',
      strength: '100mg',
      dosageForm: 'tablet',
      price: '358.31',
      indications:
        "This medication is used in the management of hypertension (high blood pressure), cardiac dysrhythmias (problem with the rate or rhythm of your heartbeat caused by changes in your heart's normal sequence of electrical impulses). Treatment of myocardial infarction (heart attack).",
      sideEffects:
        'Patients using this medicine might experience:\nSlow pulse rate\nCold hand and feet\nNausea\nDiarrhea\nTiredness\nDizziness\nDrowsiness\nLightheadedness.',
      imageUrl: 'https://product.dawaai.pk/800/iciten31_1663154981_2.webp',
    });
  });
  it('keeps every ingredient of a combination', () => {
    const html = `<script type="application/ld+json">{"@type":"Drug","name":"Combo","nonProprietaryName":"Paracetamol",
      "availableStrength":[{"activeIngredient":"Paracetamol"},{"activeIngredient":"Caffeine"}]}</script>`;
    const r = parseDawaaiPage('https://dawaai.pk/medicine/combo-5.html', html);
    assert.equal(r.kind === 'product' && r.record.generic, 'Paracetamol + Caffeine');
    assert.equal(r.kind === 'product' && r.record.sourceRecordId, '5');
    assert.equal(r.kind === 'product' && r.record.indications, null);
  });
  it('calls a page without product data dead', () => {
    assert.deepEqual(parseDawaaiPage(URL31, '<html><h1>Page not found</h1></html>'), { kind: 'dead', reason: 'no Drug or Product data' });
  });
});

describe('parseCrawlArgs', () => {
  it('needs --limit or --full', () => {
    assert.throws(() => parseCrawlArgs([]), /--limit N/);
    assert.throws(() => parseCrawlArgs(['--limit', '5', '--full']), /not both/);
    assert.throws(() => parseCrawlArgs(['--limit', '0']), /positive/);
    assert.throws(() => parseCrawlArgs(['--full', '--date', '24-12-2026']), /yyyy-mm-dd/);
    const a = parseCrawlArgs(['--limit', '100', '--date', '2026-12-24', '--no-images']);
    assert.deepEqual(a, { limit: 100, full: false, fromUrl: null, date: '2026-12-24', reparse: false, images: false });
    assert.equal(parseCrawlArgs(['--reparse']).reparse, true);
  });
});

describe('crawl loop', () => {
  const page = (n: number) =>
    `<script type="application/ld+json">{"@type":"Drug","name":"Brand${n}","nonProprietaryName":"Atenolol","drugUnit":"${n}mg","image":"https://product.dawaai.pk/800/.webp"}</script>`;
  const source = (urls: string[]): PharmacySource => ({
    code: 'testpharm',
    discover: async () => urls,
    parse: (url, html) => parseDawaaiPage(url, html),
    isMedicine: (r) => r.name !== 'Brand2',
  });
  const urls = [1, 2, 3, 4, 5, 6].map((n) => `https://shop.example/medicine/p-${n}.html`);

  function fetcher(handler: (url: string) => Response | Error, seen: string[]) {
    const fetchImpl = (async (input: string | URL | Request) => {
      const u = String(input);
      seen.push(u);
      const r = handler(u);
      if (r instanceof Error) throw r;
      return r;
    }) as typeof fetch;
    return new PoliteFetcher({ log: () => {}, sleep: async () => {}, retries: 0, fetchImpl });
  }
  const args = { limit: null, full: true, fromUrl: null, date: '2026-12-24', reparse: false, images: true };

  it('saves products, skips 404 and dead pages, and resumes without refetching', async () => {
    const db = openStaging(':memory:');
    const seen: string[] = [];
    const f = fetcher((u) => {
      const n = Number(u.match(/p-(\d)/)![1]);
      if (n === 3) return new Response('gone', { status: 404 });
      if (n === 4) return new Response('<html>not found</html>', { status: 200 });
      return new Response(page(n), { status: 200 });
    }, seen);
    const first = await crawl(source(urls), { ...args, full: false, limit: 4 }, { db, fetcher: f, log: () => {} });
    assert.deepEqual([first.saved, first.notFound, first.dead, first.attempted], [2, 1, 1, 4]);
    assert.equal(first.images.placeholder, 1);
    assert.equal(first.images['not-medicine'], 1);

    const second = await crawl(source(['ignored']), args, { db, fetcher: f, log: () => {} });
    assert.equal(second.urls, 6); // the frozen list, not a new discovery
    assert.equal(second.attempted, 2); // only pages 5 and 6
    assert.deepEqual(seen.slice(4), [urls[4], urls[5]]);
    const names = (db.prepare('SELECT name FROM enrichment_records ORDER BY page_no').all() as Array<{ name: string }>).map((r) => r.name);
    assert.deepEqual(names, ['Brand1', 'Brand2', 'Brand5', 'Brand6']);
    assert.ok(fs.existsSync(path.join(tmp, 'raw', 'testpharm', '2026-12-24', 'page-0001.html.gz')));
  });

  it('starts at --from-url and stops on a 403', async () => {
    const db = openStaging(':memory:');
    const seen: string[] = [];
    const f = fetcher((u) => (u === urls[3] ? new Response('no', { status: 403 }) : new Response(page(1), { status: 200 })), seen);
    const s = await crawl(source(urls), { ...args, fromUrl: urls[2] }, { db, fetcher: f, log: () => {} });
    assert.deepEqual(seen, [urls[2], urls[3]]);
    assert.equal(s.blocked, urls[3]);
    assert.equal(s.saved, 1);
    await assert.rejects(crawl(source(urls), { ...args, fromUrl: 'https://elsewhere/' }, { db, fetcher: f, log: () => {} }), /not in this run/);
  });

  it('skips an image that answers 403 and stops asking a host after five in a row', async () => {
    const db = openStaging(':memory:');
    const seen: string[] = [];
    const withImage = (n: number) => page(n).replace('/800/.webp', `/800/img${n}.webp`);
    const many = [1, 2, 3, 4, 5, 6, 7].map((n) => `https://shop.example/medicine/q-${n}.html`);
    const f = fetcher((u) => {
      if (u.includes('product.dawaai.pk')) return new Response('AccessDenied', { status: 403 });
      return new Response(withImage(Number(u.match(/q-(\d)/)![1])), { status: 200 });
    }, seen);
    const s = await crawl(source(many), args, { db, fetcher: f, log: () => {} });
    assert.equal(s.blocked, null);
    assert.equal(s.saved, 7);
    // page 2 is not a medicine in this source, so pages 1, 3-6 try images and page 7 doesn't
    assert.deepEqual(s.images, { 'failed-403': 5, 'not-medicine': 1, 'host-off': 1 });
    assert.equal(seen.filter((u) => u.includes('product.dawaai.pk')).length, 5);
  });

  it('stops after five failures in a row', async () => {
    const db = openStaging(':memory:');
    const f = fetcher(() => new TypeError('fetch failed'), []);
    const s = await crawl(source(urls), args, { db, fetcher: f, log: () => {} });
    assert.equal(s.failed, 5);
    assert.equal(s.stoppedOnFailures, true);
  });
});
