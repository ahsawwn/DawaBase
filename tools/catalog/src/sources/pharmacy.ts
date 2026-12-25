import { downloadImage, isPlaceholderImage } from '../images';
import { isoDate } from '../paths';
import { BlockedError, FetchFailedError, PoliteFetcher, readRawPage, saveRawPage } from '../raw';
import {
  finishRun,
  getRun,
  openStaging,
  pagesSettled,
  recordPage,
  runUrls,
  setRunUrls,
  startRun,
  upsertEnrichmentRecord,
  type EnrichmentRecordInput,
  type Staging,
} from '../staging';

/**
 * The crawl loop shared by the pharmacy sources (Dawaai, DVAGO).
 *
 * A run is one (source, date). Its product URL list is discovered once and
 * frozen in enrichment_urls; each URL's position is its page_no in
 * raw_pages. Starting the same run again skips every page that already has an
 * outcome (saved, 404, or a dead page), so an interrupted crawl resumes where
 * it stopped. --from-url skips ahead to a URL of the frozen list.
 */

export type ProductFields = Omit<EnrichmentRecordInput, 'pageNo' | 'source' | 'sourceUrl'>;

export type ParseResult =
  | { kind: 'product'; record: ProductFields }
  | { kind: 'dead'; reason: string };

export interface PharmacySource {
  code: string;
  /** Product page URLs, in a stable order. Called only when the run has no frozen list yet. */
  discover(fetcher: PoliteFetcher): Promise<string[]>;
  parse(url: string, html: string): ParseResult;
  /** Whether a parsed product is a medicine; images are downloaded for medicines only. */
  isMedicine(record: ProductFields): boolean;
}

export interface CrawlArgs {
  limit: number | null;
  full: boolean;
  fromUrl: string | null;
  date: string;
  reparse: boolean;
  images: boolean;
}

export function parseCrawlArgs(argv: string[]): CrawlArgs {
  const value = (flag: string) => {
    const i = argv.indexOf(flag);
    if (i < 0) return null;
    const v = argv[i + 1];
    if (!v || v.startsWith('--')) throw new Error(`${flag} needs a value`);
    return v;
  };
  const limitRaw = value('--limit');
  const limit = limitRaw === null ? null : Number(limitRaw);
  if (limit !== null && (!Number.isInteger(limit) || limit < 1)) throw new Error(`--limit must be a positive integer, got ${limitRaw}`);
  const full = argv.includes('--full');
  const reparse = argv.includes('--reparse');
  if (!reparse && limit === null && !full) throw new Error('pass --limit N (a probe) or --full (the whole catalog)');
  if (limit !== null && full) throw new Error('pass --limit or --full, not both');
  const date = value('--date') ?? isoDate();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`--date must be yyyy-mm-dd, got ${date}`);
  return { limit, full, fromUrl: value('--from-url'), date, reparse, images: !argv.includes('--no-images') };
}

export interface CrawlStats {
  urls: number;
  attempted: number;
  saved: number;
  dead: number;
  notFound: number;
  failed: number;
  parseErrors: number;
  images: Record<string, number>;
  blocked: string | null;
  stoppedOnFailures: boolean;
}

const MAX_CONSECUTIVE_FAILURES = 5;
const MAX_IMAGE_403_IN_A_ROW = 5;

function storeRecord(db: Staging, runId: number, source: string, pageNo: number, url: string, fields: ProductFields): number {
  return upsertEnrichmentRecord(db, runId, { ...fields, pageNo, source, sourceUrl: url });
}

export async function crawl(
  source: PharmacySource,
  args: CrawlArgs,
  opts: { db?: Staging; fetcher?: PoliteFetcher; log?: (line: string) => void } = {},
): Promise<CrawlStats> {
  const log = opts.log ?? ((l: string) => console.log(l));
  const db = opts.db ?? openStaging();
  const fetcher = opts.fetcher ?? new PoliteFetcher({ timeoutMs: 30_000, log });
  const stats: CrawlStats = { urls: 0, attempted: 0, saved: 0, dead: 0, notFound: 0, failed: 0, parseErrors: 0, images: {}, blocked: null, stoppedOnFailures: false };
  const countImage = (s: string) => (stats.images[s] = (stats.images[s] ?? 0) + 1);

  if (args.reparse) return reparse(db, source, args, stats, log);

  const run = startRun(db, source.code, args.date);
  let urls = runUrls(db, run.id);
  if (urls.length === 0) {
    log(`${source.code}: discovering product URLs`);
    urls = setRunUrls(db, run.id, await source.discover(fetcher));
  } else {
    log(`${source.code}: resuming run ${args.date} with its ${urls.length} frozen URLs`);
  }
  stats.urls = urls.length;

  let start = 0;
  if (args.fromUrl) {
    start = urls.indexOf(args.fromUrl);
    if (start < 0) throw new Error(`--from-url is not in this run's URL list: ${args.fromUrl}`);
  }
  const settled = pagesSettled(db, run.id);
  let todo = urls.map((url, i) => ({ url, pageNo: i + 1 })).slice(start).filter((p) => !settled.has(p.pageNo));
  if (args.limit !== null) todo = todo.slice(0, args.limit);
  log(`${source.code}: ${urls.length} URLs, ${settled.size} already done, ${todo.length} to fetch`);

  let consecutive = 0;
  // An image bucket answers 403 for a missing file, so one 403 is one failed
  // image. Five in a row from one host means it is refusing us: stop asking it.
  const image403InARow = new Map<string, number>();
  const imageHostsOff = new Set<string>();
  for (const { url, pageNo } of todo) {
    stats.attempted++;
    let result;
    try {
      result = await fetcher.get(url);
    } catch (err) {
      if (err instanceof BlockedError) {
        stats.blocked = url;
        log(`STOPPED: ${err.message}. Resume later with --from-url ${url}`);
        break;
      }
      const msg = err instanceof Error ? err.message : String(err);
      recordPage(db, run.id, { pageNo, url, status: err instanceof FetchFailedError ? err.status : null, bytes: null, sha256: null, path: null, rows: null, error: msg });
      stats.failed++;
      if (++consecutive >= MAX_CONSECUTIVE_FAILURES) {
        stats.stoppedOnFailures = true;
        log(`STOPPED after ${consecutive} failures in a row (last: ${msg}). Resume with the same command.`);
        break;
      }
      continue;
    }
    consecutive = 0;
    if (result.status === 404) {
      recordPage(db, run.id, { pageNo, url, status: 404, bytes: result.bytes, sha256: result.sha256, path: null, rows: 0, error: null });
      stats.notFound++;
      continue;
    }
    let parsed: ParseResult;
    try {
      parsed = source.parse(url, result.body);
    } catch (err) {
      const msg = `parse: ${err instanceof Error ? err.message : String(err)}`;
      saveRawPage(db, run.id, source.code, args.date, pageNo, result, 0, msg, false);
      stats.parseErrors++;
      continue;
    }
    if (parsed.kind === 'dead') {
      saveRawPage(db, run.id, source.code, args.date, pageNo, result, 0, 'dead-page', false);
      stats.dead++;
      continue;
    }
    saveRawPage(db, run.id, source.code, args.date, pageNo, result, 1, null, false);
    const recordId = storeRecord(db, run.id, source.code, pageNo, url, parsed.record);
    stats.saved++;
    const imageUrl = parsed.record.imageUrl;
    if (args.images && source.isMedicine(parsed.record) && imageUrl && !isPlaceholderImage(imageUrl)) {
      const host = new URL(imageUrl).host;
      if (imageHostsOff.has(host)) {
        countImage('host-off');
      } else {
        const img = await downloadImage(db, fetcher, { url: imageUrl, source: source.code, brand: parsed.record.name, recordId, medicineId: null });
        countImage(img.status === 'failed' && img.error === 'HTTP 403' ? 'failed-403' : img.status);
        const n = img.error === 'HTTP 403' ? (image403InARow.get(host) ?? 0) + 1 : 0;
        image403InARow.set(host, n);
        if (n >= MAX_IMAGE_403_IN_A_ROW) {
          imageHostsOff.add(host);
          log(`image host ${host} answered 403 ${n} times in a row: no more images from it in this run (pages continue)`);
        }
      }
    } else if (parsed.record.imageUrl) {
      countImage(source.isMedicine(parsed.record) ? 'placeholder' : 'not-medicine');
    }
    if (stats.attempted % 100 === 0) log(`-- progress: ${stats.attempted}/${todo.length}, last page ${pageNo} ${url}`);
  }
  const done = finishRun(db, run.id);
  log(`${source.code} run ${args.date}: pages_ok ${done.pages_ok}, pages_failed ${done.pages_failed} (dead pages and parse errors count as failed)`);
  return stats;
}

/** Parses the run's saved raw pages again (after a parser fix), without fetching. */
function reparse(db: Staging, source: PharmacySource, args: CrawlArgs, stats: CrawlStats, log: (l: string) => void): CrawlStats {
  const run = getRun(db, source.code, args.date);
  if (!run) throw new Error(`no ${source.code} run on ${args.date}`);
  const pages = db
    .prepare(`SELECT page_no, url FROM raw_pages WHERE run_id = ? AND status = 200 AND path IS NOT NULL ORDER BY page_no`)
    .all(run.id) as Array<{ page_no: number; url: string }>;
  stats.urls = pages.length;
  for (const p of pages) {
    stats.attempted++;
    const html = readRawPage(source.code, args.date, p.page_no);
    let parsed: ParseResult;
    try {
      parsed = source.parse(p.url, html);
    } catch (err) {
      db.prepare('UPDATE raw_pages SET error = ? WHERE run_id = ? AND page_no = ?').run(`parse: ${err instanceof Error ? err.message : String(err)}`, run.id, p.page_no);
      stats.parseErrors++;
      continue;
    }
    if (parsed.kind === 'dead') {
      db.prepare(`UPDATE raw_pages SET error = 'dead-page', rows = 0 WHERE run_id = ? AND page_no = ?`).run(run.id, p.page_no);
      db.prepare('DELETE FROM enrichment_records WHERE run_id = ? AND page_no = ?').run(run.id, p.page_no);
      stats.dead++;
      continue;
    }
    db.prepare('UPDATE raw_pages SET error = NULL, rows = 1 WHERE run_id = ? AND page_no = ?').run(run.id, p.page_no);
    storeRecord(db, run.id, source.code, p.page_no, p.url, parsed.record);
    stats.saved++;
  }
  log(`${source.code} reparse of ${args.date}: ${stats.saved} records, ${stats.dead} dead, ${stats.parseErrors} parse errors`);
  return stats;
}

export function printStats(code: string, s: CrawlStats): void {
  console.log(
    `${code}: urls ${s.urls}, attempted ${s.attempted}, saved ${s.saved}, dead ${s.dead}, 404 ${s.notFound}, failed ${s.failed}, parse_errors ${s.parseErrors}, images ${JSON.stringify(s.images)}${s.blocked ? `, BLOCKED at ${s.blocked}` : ''}`,
  );
}

/** <loc> values of a sitemap. */
export function sitemapLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
}

/** Text of an HTML fragment with its block structure kept as line breaks. */
export function blockText($: import('cheerio').CheerioAPI, el: import('cheerio').Cheerio<any>): string | null {
  const c = el.clone();
  c.find('script, style, noscript').remove();
  c.find('br').replaceWith('\n');
  c.find('p, li, div, h3, h4, h5, tr, ul, ol').each((_, e) => {
    $(e).append('\n');
  });
  const text = c
    .text()
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
  return text || null;
}

/** Exit codes: 0 done, 1 stopped on failures, 2 blocked (403). */
export async function runCli(source: PharmacySource): Promise<void> {
  let args: CrawlArgs;
  try {
    args = parseCrawlArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(64);
  }
  const stats = await crawl(source, args);
  printStats(source.code, stats);
  if (stats.blocked) process.exit(2);
  if (stats.stoppedOnFailures) process.exit(1);
}
