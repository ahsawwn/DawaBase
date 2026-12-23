import { Logger } from '@nestjs/common';
import { FetchedPage } from './types';

export const USER_AGENT = 'DawaBase/0.1 (+https://github.com/ahsawwn/DawaBase)';
const TIMEOUT_MS = 10_000;

export class SourceFetchError extends Error {
  constructor(
    message: string,
    readonly url: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'SourceFetchError';
  }
}

/**
 * Plain HTTP GET with a timeout, one retry on 5xx, an identifying User-Agent
 * and a minimum gap between requests to the same source. No browser
 * automation: a source that needs JavaScript doesn't get an adapter.
 */
export abstract class BaseHttpAdapter {
  abstract readonly crawlDelayMs: number;
  protected readonly logger = new Logger(this.constructor.name);
  private lastRequestAt = 0;

  /** Overridable in tests. */
  protected fetchImpl: typeof fetch = (input, init) => fetch(input, init);
  protected sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

  protected async get(url: string): Promise<FetchedPage> {
    const first = await this.request(url);
    if (first.status >= 500) {
      this.logger.warn(`${url} -> ${first.status}, retrying once`);
      const second = await this.request(url);
      return this.checked(second);
    }
    return this.checked(first);
  }

  protected async getAll(urls: string[]): Promise<FetchedPage[]> {
    const pages: FetchedPage[] = [];
    for (const url of urls) pages.push(await this.get(url));
    return pages;
  }

  private checked(page: FetchedPage): FetchedPage {
    if (page.status < 200 || page.status >= 300) {
      throw new SourceFetchError(`${page.url} returned HTTP ${page.status}`, page.url, page.status);
    }
    return page;
  }

  private async request(url: string): Promise<FetchedPage> {
    const wait = this.lastRequestAt + this.crawlDelayMs - Date.now();
    if (this.lastRequestAt > 0 && wait > 0) await this.sleep(wait);

    const started = Date.now();
    try {
      const res = await this.fetchImpl(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xml;q=0.9,*/*;q=0.8' },
        redirect: 'follow',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const body = await res.text();
      this.logger.log(`GET ${url} -> ${res.status}, ${Buffer.byteLength(body)} bytes, ${Date.now() - started} ms`);
      return { url, status: res.status, body };
    } catch (e) {
      const reason = e instanceof Error ? (e.name === 'TimeoutError' ? `timed out after ${TIMEOUT_MS} ms` : e.message) : String(e);
      throw new SourceFetchError(`${url}: ${reason}`, url);
    } finally {
      this.lastRequestAt = Date.now();
    }
  }
}
