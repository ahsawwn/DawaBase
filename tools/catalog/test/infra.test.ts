import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { before, describe, it } from 'node:test';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dawabase-catalog-'));
process.env.CATALOG_DIR = tmp;

import { chunk, toCsv, writeChunks } from '../src/export';
import { paths } from '../src/paths';
import { BlockedError, FetchFailedError, PoliteFetcher, readRawPage, saveRawPage } from '../src/raw';
import { finishRun, openStaging, pagesDone, replacePageProducts, startRun } from '../src/staging';

function fakeFetch(responses: Array<number | Error>, seen: string[] = []): typeof fetch {
  let i = 0;
  return (async (input: string | URL | Request, init?: RequestInit) => {
    seen.push(String((init?.headers as Record<string, string>)['User-Agent']));
    const r = responses[Math.min(i++, responses.length - 1)];
    if (r instanceof Error) throw r;
    return new Response(r === 200 ? '<html>ok</html>' : 'x', { status: r });
  }) as typeof fetch;
}

const quiet = { log: () => {}, sleep: async () => {} };

describe('PoliteFetcher', () => {
  it('sends the User-Agent and hashes the body', async () => {
    const ua: string[] = [];
    const f = new PoliteFetcher({ ...quiet, fetchImpl: fakeFetch([200], ua) });
    const r = await f.get('https://example.org/a');
    assert.equal(r.status, 200);
    assert.equal(r.sha256.length, 64);
    assert.equal(ua[0], 'DawaBase/0.1 (+https://github.com/ahsawwn/DawaBase)');
  });
  it('waits between requests to the same host', async () => {
    const waits: number[] = [];
    let clock = 0;
    const f = new PoliteFetcher({
      log: () => {},
      fetchImpl: fakeFetch([200]),
      now: () => clock,
      sleep: async (ms) => {
        waits.push(ms);
        clock += ms;
      },
      minIntervalMs: 1000,
    });
    await f.get('https://example.org/1');
    await f.get('https://example.org/2');
    assert.deepEqual(waits, [1000]);
  });
  it('retries 5xx and timeouts with backoff, then fails', async () => {
    const waits: number[] = [];
    const f = new PoliteFetcher({
      log: () => {},
      minIntervalMs: 0,
      sleep: async (ms) => void waits.push(ms),
      fetchImpl: fakeFetch([503, new Error('timeout'), 502, 500]),
    });
    await assert.rejects(f.get('https://example.org/x'), FetchFailedError);
    assert.deepEqual(waits.filter((w) => w > 0), [2000, 4000, 8000]);
  });
  it('recovers when a retry succeeds', async () => {
    const f = new PoliteFetcher({ ...quiet, minIntervalMs: 0, fetchImpl: fakeFetch([503, 200]) });
    assert.equal((await f.get('https://example.org/x')).status, 200);
  });
  it('returns 404 for skip-and-log', async () => {
    const f = new PoliteFetcher({ ...quiet, fetchImpl: fakeFetch([404]) });
    assert.equal((await f.get('https://example.org/x')).status, 404);
  });
  it('stops on 403 without retrying', async () => {
    let calls = 0;
    const f = new PoliteFetcher({
      ...quiet,
      fetchImpl: (async () => {
        calls++;
        return new Response('no', { status: 403 });
      }) as typeof fetch,
    });
    await assert.rejects(f.get('https://example.org/x'), BlockedError);
    assert.equal(calls, 1);
  });
});

describe('staging', () => {
  const db = openStaging(':memory:');
  let runId = 0;
  before(() => {
    runId = startRun(db, 'drap-price', '2026-12-24').id;
  });
  it('resumes the same run on the same date', () => {
    assert.equal(startRun(db, 'drap-price', '2026-12-24').id, runId);
    assert.notEqual(startRun(db, 'drap-price', '2026-12-25').id, runId);
  });
  it('saves raw pages and knows which are done', async () => {
    const f = new PoliteFetcher({ ...quiet, fetchImpl: fakeFetch([200]) });
    const r = await f.get('https://example.org/public/price?page=1');
    saveRawPage(db, runId, 'drap-price', '2026-12-24', 1, r, 20);
    assert.deepEqual([...pagesDone(db, runId)], [1]);
    assert.equal(readRawPage('drap-price', '2026-12-24', 1), '<html>ok</html>');
    const meta = JSON.parse(fs.readFileSync(paths.rawMeta('drap-price', '2026-12-24'), 'utf8'));
    assert.equal(meta['1'].sha256, r.sha256);
    const run = finishRun(db, runId);
    assert.equal(run.pages_ok, 1);
    assert.equal(run.pages_failed, 0);
  });
  it('replaces a page\'s products instead of duplicating them', () => {
    const row = {
      rowNo: 1, rawName: 'A', rawComposition: null, rawManufacturer: null, licenceType: null,
      licenceNo: null, rawCategory: null, rawPack: null, rawPrice: null, regNo: '000001',
      effectiveFrom: null, sourceUrl: 'https://example.org', rawJson: {},
    };
    replacePageProducts(db, runId, 'drap-price', 1, [row, { ...row, rowNo: 2 }]);
    replacePageProducts(db, runId, 'drap-price', 1, [row]);
    const { n } = db.prepare('SELECT COUNT(*) n FROM raw_products').get() as { n: number };
    assert.equal(n, 1);
  });
});

describe('export', () => {
  const row = {
    name: 'Azolive',
    generic: 'Azithromycin',
    manufacturer: 'Olive Laboratories',
    dosageForm: 'TABLET',
    strength: '250 mg',
    packSize: '6 tablets',
    pricePkr: '300.99',
    sourceCode: 'drap',
    sourceRecordId: '038233',
    sourceUrl: 'https://e.dra.gov.pk/public/price',
  };
  it('writes the importer header and quotes only when needed', () => {
    const csv = toCsv([row, { ...row, name: 'A, "B"' }], ['Source: test']);
    assert.equal(
      csv,
      '# Source: test\n' +
        'name,generic,manufacturer,category,dosageForm,strength,packSize,pricePkr,description,sourceCode,sourceRecordId,sourceUrl\n' +
        'Azolive,Azithromycin,Olive Laboratories,,TABLET,250 mg,6 tablets,300.99,,drap,038233,https://e.dra.gov.pk/public/price\n' +
        '"A, ""B""",Azithromycin,Olive Laboratories,,TABLET,250 mg,6 tablets,300.99,,drap,038233,https://e.dra.gov.pk/public/price\n',
    );
  });
  it('splits into parts of 500', () => {
    assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
    const rows = Array.from({ length: 1201 }, (_, i) => ({ ...row, name: `M${i}` }));
    const parts = writeChunks(rows, {
      run: 'test-run',
      source: 'drap',
      date: '2026-12-24',
      batchPrefix: 'bulk-drap-2026-12-24',
    });
    assert.deepEqual(parts.map((p) => p.rows), [500, 500, 201]);
    assert.equal(parts[2].batchName, 'bulk-drap-2026-12-24-part-003');
    assert.ok(parts[0].file.endsWith('dawabase-drap-2026-12-24-part-001.csv'));
    assert.equal(fs.readFileSync(parts[2].file, 'utf8').trim().split('\n').length, 202);
  });
});
