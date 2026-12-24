import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { paths } from './paths';
import { recordPage, type Staging } from './staging';

export const USER_AGENT = 'DawaBase/0.1 (+https://github.com/ahsawwn/DawaBase)';

/** A 403: the host is refusing us. The whole run stops; we never push past it. */
export class BlockedError extends Error {
  constructor(
    readonly url: string,
    readonly status: number,
  ) {
    super(`blocked: ${url} answered ${status}; stopping the run`);
    this.name = 'BlockedError';
  }
}

/** A request that still failed after its retries (or a 4xx we don't retry). */
export class FetchFailedError extends Error {
  constructor(
    message: string,
    readonly url: string,
    readonly status: number | null,
  ) {
    super(message);
    this.name = 'FetchFailedError';
  }
}

export interface FetchResult {
  url: string;
  status: number;
  body: string;
  bytes: number;
  sha256: string;
  ms: number;
}

export interface PoliteFetcherOptions {
  /** Minimum gap between two requests to the same host. Default 1000 ms (1 req/s). */
  minIntervalMs?: number;
  /** Per-request timeout. Default 10 s. */
  timeoutMs?: number;
  /** Retries on 5xx, timeouts and network errors. Default 3. */
  retries?: number;
  /** Backoff before retry n (1-based) is backoffMs * 2^(n-1). Default 2000. */
  backoffMs?: number;
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  log?: (line: string) => void;
}

const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * fetch wrapper for crawling: one User-Agent, a per-host politeness gap,
 * a timeout, retries with backoff on 5xx/timeouts, 404 returned (to be logged
 * and skipped) and 403 thrown as BlockedError.
 */
export class PoliteFetcher {
  private readonly lastRequest = new Map<string, number>();
  private readonly minIntervalMs: number;
  private readonly timeoutMs: number;
  private readonly retries: number;
  private readonly backoffMs: number;
  private readonly fetchImpl: typeof fetch;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly now: () => number;
  private readonly log: (line: string) => void;

  constructor(opts: PoliteFetcherOptions = {}) {
    this.minIntervalMs = opts.minIntervalMs ?? 1000;
    this.timeoutMs = opts.timeoutMs ?? 10_000;
    this.retries = opts.retries ?? 3;
    this.backoffMs = opts.backoffMs ?? 2000;
    this.fetchImpl = opts.fetchImpl ?? fetch;
    this.sleep = opts.sleep ?? defaultSleep;
    this.now = opts.now ?? Date.now;
    this.log = opts.log ?? ((line) => console.log(line));
  }

  private async waitTurn(host: string): Promise<void> {
    const last = this.lastRequest.get(host);
    if (last !== undefined) {
      const wait = last + this.minIntervalMs - this.now();
      if (wait > 0) await this.sleep(wait);
    }
    this.lastRequest.set(host, this.now());
  }

  /** A page, as text. 200 and 404 are returned; 403 throws BlockedError. */
  async get(url: string): Promise<FetchResult> {
    const r = await this.request(url, 'text/html,application/xhtml+xml');
    const body = r.bytes.toString('utf8');
    return { url, status: r.status, body, bytes: r.bytes.length, sha256: sha256(r.bytes), ms: r.ms };
  }

  /** A binary resource (an image), with the same politeness, retries and 403 rule. */
  async getBytes(url: string): Promise<BinaryResult> {
    const r = await this.request(url, 'image/*');
    return { url, status: r.status, body: r.bytes, contentType: r.contentType, ms: r.ms };
  }

  private async request(
    url: string,
    accept: string,
  ): Promise<{ status: number; bytes: Buffer; contentType: string | null; ms: number }> {
    const host = new URL(url).host;
    let lastError = '';
    let lastStatus: number | null = null;
    for (let attempt = 0; attempt <= this.retries; attempt++) {
      if (attempt > 0) {
        const backoff = this.backoffMs * 2 ** (attempt - 1);
        this.log(`  retry ${attempt}/${this.retries} in ${backoff} ms (${lastError})`);
        await this.sleep(backoff);
      }
      await this.waitTurn(host);
      const started = this.now();
      let res: Response;
      let bytes: Buffer;
      try {
        res = await this.fetchImpl(url, {
          headers: { 'User-Agent': USER_AGENT, Accept: accept },
          signal: AbortSignal.timeout(this.timeoutMs),
        });
        bytes = Buffer.from(await res.arrayBuffer());
      } catch (err) {
        lastStatus = null;
        lastError = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
        continue;
      }
      const ms = this.now() - started;
      this.log(`GET ${url} ${res.status} ${bytes.length}B ${ms}ms`);
      if (res.status === 403) throw new BlockedError(url, res.status);
      if (res.status >= 500) {
        lastStatus = res.status;
        lastError = `HTTP ${res.status}`;
        continue;
      }
      if (res.status !== 200 && res.status !== 404) {
        throw new FetchFailedError(`HTTP ${res.status} for ${url}`, url, res.status);
      }
      return { status: res.status, bytes, contentType: res.headers.get('content-type'), ms };
    }
    throw new FetchFailedError(
      `${url} failed after ${this.retries} retries: ${lastError}`,
      url,
      lastStatus,
    );
  }
}

function sha256(b: Buffer): string {
  return crypto.createHash('sha256').update(b).digest('hex');
}

export interface BinaryResult {
  url: string;
  status: number;
  body: Buffer;
  contentType: string | null;
  ms: number;
}

interface MetaEntry {
  url: string;
  status: number;
  bytes: number;
  sha256: string;
  fetchedAt: string;
}

/**
 * Saves a fetched page: gzipped body on disk, an entry in that day's meta.json,
 * and a raw_pages row. Returns the file path. Pass writeMeta = false for
 * crawls of thousands of pages: meta.json is rewritten whole on each save,
 * and raw_pages already holds the same url, status, size and sha256.
 */
export function saveRawPage(
  db: Staging,
  runId: number,
  source: string,
  date: string,
  pageNo: number,
  result: FetchResult,
  parsedRows: number | null,
  error: string | null = null,
  writeMeta = true,
): string {
  const file = paths.rawPage(source, date, pageNo);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, zlib.gzipSync(result.body));

  if (writeMeta) writeMetaEntry(source, date, pageNo, result);
  recordPage(db, runId, {
    pageNo,
    url: result.url,
    status: result.status,
    bytes: result.bytes,
    sha256: result.sha256,
    path: path.relative(paths.root(), file).split(path.sep).join('/'),
    rows: parsedRows,
    error,
  });
  return file;
}

function writeMetaEntry(source: string, date: string, pageNo: number, result: FetchResult): void {
  const metaFile = paths.rawMeta(source, date);
  const meta: Record<string, MetaEntry> = fs.existsSync(metaFile)
    ? JSON.parse(fs.readFileSync(metaFile, 'utf8'))
    : {};
  meta[String(pageNo)] = {
    url: result.url,
    status: result.status,
    bytes: result.bytes,
    sha256: result.sha256,
    fetchedAt: new Date().toISOString(),
  };
  fs.writeFileSync(metaFile, JSON.stringify(meta, null, 2));
}

/** Reads a saved raw page back (for re-parsing without re-fetching). */
export function readRawPage(source: string, date: string, pageNo: number): string {
  return zlib.gunzipSync(fs.readFileSync(paths.rawPage(source, date, pageNo))).toString('utf8');
}
