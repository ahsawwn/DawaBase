import * as cheerio from 'cheerio';
import { isoDate } from '../paths';
import { collapse, splitManufacturer } from '../normalize';
import {
  BlockedError,
  FetchFailedError,
  PoliteFetcher,
  readRawPage,
  saveRawPage,
} from '../raw';
import {
  finishRun,
  openStaging,
  pagesDone,
  recordPage,
  replacePageProducts,
  startRun,
  transaction,
  type RawProductInput,
  type Staging,
} from '../staging';

/**
 * DRAP Pharmaceutical Product Price Index crawler.
 * https://e.dra.gov.pk/public/price?page=N: a server-rendered table, 20 rows
 * per page. robots.txt (checked 2026-12-24) disallows only /admin and /api/.
 */

export const SOURCE = 'drap-price';
export const INDEX_URL = 'https://e.dra.gov.pk/public/price';
export const pageUrl = (n: number) => `${INDEX_URL}?page=${n}`;

export const EXPECTED_HEADERS = [
  'Product Name',
  'Reg. Number',
  'Manufacturer',
  'Category',
  'Pack Size',
  'Price',
  'Effective From',
];

/** The page no longer looks like the table we parse. Stop; don't guess. */
export class StructureError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StructureError';
  }
}

export interface ParsedPage {
  pageNo: number | null;
  lastPage: number | null;
  rows: RawProductInput[];
}

/** Parses one price-index page into raw rows, exactly as shown. */
export function parseDrapPricePage(html: string): ParsedPage {
  const $ = cheerio.load(html);
  const headers = $('table thead th')
    .map((_, th) => collapse($(th).text()))
    .get();
  if (headers.join('|') !== EXPECTED_HEADERS.join('|')) {
    throw new StructureError(`unexpected table headers: ${JSON.stringify(headers)}`);
  }

  const pager = $('p:contains("Showing page")').first().find('span');
  const pageNo = pager.length >= 2 ? Number(collapse(pager.eq(0).text())) || null : null;
  const lastPage = pager.length >= 2 ? Number(collapse(pager.eq(1).text()).replace(/,/g, '')) || null : null;

  const rows: RawProductInput[] = [];
  $('table tbody tr').each((i, tr) => {
    const td = $(tr).children('td');
    if (td.length !== EXPECTED_HEADERS.length) {
      throw new StructureError(`row ${i + 1} has ${td.length} cells, expected ${EXPECTED_HEADERS.length}`);
    }
    const nameLines = td.eq(0).find('.ml-4 > div');
    const name = collapse(nameLines.eq(0).text());
    const composition = collapse(nameLines.eq(1).text()) || null;
    if (!name) throw new StructureError(`row ${i + 1} has no product name`);
    const companyLines = td.eq(2).find('div');
    const company = splitManufacturer(
      companyLines.length ? companyLines.eq(0).text() : td.eq(2).text(),
      companyLines.length > 1 ? companyLines.eq(1).text() : null,
    );
    const cells = {
      productName: name,
      composition,
      regNo: collapse(td.eq(1).text()) || null,
      manufacturer: company.name || null,
      licence: collapse(companyLines.eq(1).text()) || null,
      category: collapse(td.eq(3).text()) || null,
      packSize: collapse(td.eq(4).text()) || null,
      price: collapse(td.eq(5).text()) || null,
      effectiveFrom: collapse(td.eq(6).text()) || null,
    };
    rows.push({
      rowNo: i + 1,
      rawName: name,
      rawComposition: composition,
      rawManufacturer: cells.manufacturer,
      licenceType: company.licenceType,
      licenceNo: company.licenceNo,
      rawCategory: cells.category,
      rawPack: cells.packSize,
      rawPrice: cells.price,
      regNo: cells.regNo,
      effectiveFrom: cells.effectiveFrom,
      sourceUrl: INDEX_URL,
      rawJson: cells,
    });
  });
  return { pageNo, lastPage, rows };
}

// ------------------------------------------------------------------------ CLI

interface Args {
  from: number;
  to: number | null;
  date: string;
  checkpoint: number;
  reparse: boolean;
}

const USAGE = `Usage: pnpm --filter catalog run crawl:drap-price [-- options]

  --pages A-B        Only pages A to B (e.g. 1-5). Default: 1 to the last page
  --date YYYY-MM-DD  Run date (default: today, UTC). Same date = resume
  --checkpoint N     Print progress every N pages (default 25)
  --reparse          Re-parse saved raw pages; fetch nothing
  -h, --help         Show this help`;

export function parseArgs(argv: string[]): Args {
  const args: Args = { from: 1, to: null, date: isoDate(), checkpoint: 25, reparse: false };
  const list = argv.filter((a) => a !== '--');
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a === '-h' || a === '--help') {
      console.log(USAGE);
      process.exit(0);
    } else if (a === '--pages') {
      const m = (list[++i] ?? '').match(/^(\d+)(?:-(\d+))?$/);
      if (!m) throw new Error('--pages needs A-B, e.g. 1-5');
      args.from = Number(m[1]);
      args.to = Number(m[2] ?? m[1]);
      if (args.to < args.from) throw new Error('--pages: B must not be below A');
    } else if (a === '--date') {
      args.date = list[++i] ?? '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(args.date)) throw new Error('--date needs YYYY-MM-DD');
    } else if (a === '--checkpoint') {
      args.checkpoint = Number(list[++i]);
      if (!(args.checkpoint >= 1)) throw new Error('--checkpoint needs a positive number');
    } else if (a === '--reparse') {
      args.reparse = true;
    } else {
      throw new Error(`unknown option ${a}\n${USAGE}`);
    }
  }
  return args;
}

function duration(ms: number): string {
  const s = Math.round(ms / 1000);
  return s >= 60 ? `${Math.floor(s / 60)}m${String(s % 60).padStart(2, '0')}s` : `${s}s`;
}

function stats(db: Staging, runId: number) {
  return db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM raw_pages WHERE run_id = ? AND status = 200 AND error IS NULL) AS pages_ok,
         (SELECT COUNT(*) FROM raw_pages WHERE run_id = ? AND (status IS NULL OR status <> 200 OR error IS NOT NULL)) AS pages_failed,
         (SELECT COUNT(*) FROM raw_products WHERE run_id = ?) AS rows_parsed,
         (SELECT COUNT(DISTINCT reg_no) FROM raw_products WHERE run_id = ?) AS distinct_reg_no`,
    )
    .get(runId, runId, runId, runId) as {
    pages_ok: number;
    pages_failed: number;
    rows_parsed: number;
    distinct_reg_no: number;
  };
}

/** Stores one fetched page: raw snapshot and its rows, in one transaction. */
function storePage(
  db: Staging,
  runId: number,
  date: string,
  pageNo: number,
  result: Parameters<typeof saveRawPage>[5],
): ParsedPage {
  const parsed = parseDrapPricePage(result.body);
  transaction(db, () => {
    saveRawPage(db, runId, SOURCE, date, pageNo, result, parsed.rows.length);
    replacePageProducts(db, runId, SOURCE, pageNo, parsed.rows);
  });
  return parsed;
}

const MAX_CONSECUTIVE_FAILURES = 5;

export async function main(argv: string[]): Promise<number> {
  const args = parseArgs(argv);
  const db = openStaging();
  const run = startRun(db, SOURCE, args.date);
  console.log(`run #${run.id} ${SOURCE} ${args.date}`);

  if (args.reparse) {
    const pages = db
      .prepare('SELECT page_no FROM raw_pages WHERE run_id = ? AND status = 200 ORDER BY page_no')
      .all(run.id) as Array<{ page_no: number }>;
    for (const { page_no } of pages) {
      const body = readRawPage(SOURCE, args.date, page_no);
      const parsed = parseDrapPricePage(body);
      transaction(db, () => replacePageProducts(db, run.id, SOURCE, page_no, parsed.rows));
    }
    console.log(`re-parsed ${pages.length} saved pages`);
    console.log(JSON.stringify(stats(db, run.id)));
    finishRun(db, run.id);
    return 0;
  }

  const fetcher = new PoliteFetcher({ minIntervalMs: 1000, log: () => {} });
  const done = pagesDone(db, run.id);
  let last = args.to;
  const started = Date.now();
  let fetched = 0;
  let consecutiveFailures = 0;

  try {
    if (last === null) {
      // Read the pager on page 1 for the last page number.
      const first = await fetcher.get(pageUrl(1));
      if (first.status !== 200) throw new FetchFailedError(`page 1 answered ${first.status}`, first.url, first.status);
      const parsed = storePage(db, run.id, args.date, 1, first);
      done.add(1);
      fetched++;
      last = parsed.lastPage;
      console.log(last ? `pager: last page ${last}` : 'pager: no page count; probing until an empty page');
    }

    for (let page = args.from; last === null || page <= last; page++) {
      if (done.has(page)) continue;
      let result;
      try {
        result = await fetcher.get(pageUrl(page));
      } catch (err) {
        if (err instanceof BlockedError) throw err;
        if (!(err instanceof FetchFailedError)) throw err;
        recordPage(db, run.id, {
          pageNo: page, url: pageUrl(page), status: err.status, bytes: null,
          sha256: null, path: null, rows: null, error: err.message,
        });
        console.log(`page ${page}: FAILED ${err.message}`);
        if (++consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
          throw new Error(`${MAX_CONSECUTIVE_FAILURES} pages failed in a row; stopping`);
        }
        continue;
      }
      fetched++;
      if (result.status === 404) {
        recordPage(db, run.id, {
          pageNo: page, url: result.url, status: 404, bytes: result.bytes,
          sha256: result.sha256, path: null, rows: 0, error: 'not found',
        });
        console.log(`page ${page}: 404, skipped`);
        continue;
      }
      consecutiveFailures = 0;
      const parsed = storePage(db, run.id, args.date, page, result);
      if (parsed.rows.length === 0) {
        if (last === null) {
          console.log(`page ${page}: empty; last page is ${page - 1}`);
          break;
        }
        console.log(`page ${page}: 0 rows`);
      }
      if (args.to === null && parsed.lastPage && last !== null && parsed.lastPage !== last) {
        console.log(`page ${page}: pager now says ${parsed.lastPage} pages (was ${last})`);
        last = parsed.lastPage;
      }
      if (fetched % args.checkpoint === 0) {
        const s = stats(db, run.id);
        const elapsed = Date.now() - started;
        const remaining = last ? last - page : 0;
        const eta = remaining * (elapsed / fetched);
        console.log(
          `[page ${page}/${last ?? '?'}] ok=${s.pages_ok} failed=${s.pages_failed} rows=${s.rows_parsed} ` +
            `elapsed=${duration(elapsed)} eta=${duration(eta)}`,
        );
      }
    }
  } catch (err) {
    finishRun(db, run.id);
    const s = stats(db, run.id);
    console.error(`STOPPED: ${err instanceof Error ? `${err.name}: ${err.message}` : String(err)}`);
    console.error(JSON.stringify(s));
    return err instanceof BlockedError ? 2 : 1;
  }

  const finished = finishRun(db, run.id);
  const s = stats(db, run.id);
  console.log(`done in ${duration(Date.now() - started)}; fetched ${fetched} pages this time`);
  console.log(
    JSON.stringify({ pages_ok: finished.pages_ok, pages_failed: finished.pages_failed, rows_parsed: s.rows_parsed, distinct_reg_no: s.distinct_reg_no }),
  );
  return 0;
}

if (require.main === module) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (err) => {
      console.error(err instanceof Error ? err.message : err);
      process.exit(1);
    },
  );
}
