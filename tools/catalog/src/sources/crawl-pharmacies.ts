import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { PoliteFetcher } from '../raw';
import { openStaging } from '../staging';
import { dawaai } from './dawaai';
import { dvago } from './dvago';
import { crawl, parseCrawlArgs, printStats, type CrawlArgs, type CrawlStats, type PharmacySource } from './pharmacy';

/**
 * One command for the whole enrichment load: crawls Dawaai and DVAGO at the
 * same time (different hosts, each still at 1 request per second), then runs
 * the matcher. Resumable like the single crawls: run it again with the same
 * --date and it continues where it stopped.
 *
 *   pnpm --filter catalog run crawl:pharmacies -- --full --date 2026-12-24
 *
 * Exit codes: 0 done, 1 a crawl stopped on failures, 2 a site answered 403.
 */

async function main(): Promise<void> {
  let args: CrawlArgs;
  try {
    args = parseCrawlArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(64);
  }
  const db = openStaging();
  const run = (source: PharmacySource): Promise<CrawlStats> => {
    const log = (line: string) => console.log(`[${source.code}] ${line}`);
    return crawl(source, args, { db, log, fetcher: new PoliteFetcher({ timeoutMs: 30_000, log }) });
  };
  const started = Date.now();
  const [a, b] = await Promise.all([run(dawaai), run(dvago)]);
  printStats(dawaai.code, a);
  printStats(dvago.code, b);
  console.log(`crawls finished in ${((Date.now() - started) / 3_600_000).toFixed(2)} h`);

  if (a.blocked || b.blocked) {
    console.log('a site answered 403: not running the matcher');
    process.exit(2);
  }
  if (a.stoppedOnFailures || b.stoppedOnFailures) {
    console.log('a crawl stopped on failures: run the same command again to resume; not running the matcher yet');
    process.exit(1);
  }
  if (args.limit !== null) return; // a probe: leave matching to the caller
  console.log('running the matcher');
  const res = spawnSync(process.execPath, [require.resolve('tsx/cli'), path.join(__dirname, 'enrich-match.ts')], {
    stdio: 'inherit',
  });
  process.exit(res.status ?? 1);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
