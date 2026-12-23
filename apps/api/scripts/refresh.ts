#!/usr/bin/env tsx
// DawaBase data refresh CLI (ADR-0008): runs source adapters and imports
// what they read through the normal import pipeline. Update-only: it never
// creates medicines. See docs/importing.md#automated-refresh.

import { parseArgs } from 'node:util';
import { getAdapter, listAdapters } from '../src/adapters/register-adapters';
import { SourceAdapter } from '../src/adapters/types';
import { ImportService } from '../src/import/import.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { RefreshResult, RefreshService } from '../src/refresh/refresh.service';

const USAGE = `Usage:
  pnpm --filter api run data:refresh --source=<code> [--dry-run]
  pnpm --filter api run data:refresh --all [--dry-run]
  pnpm --filter api run data:refresh --source=<code> --health
  pnpm --filter api run data:refresh --all --health

Options:
  --source=<code>   One source, by DataSource code
  --all             Every source with an adapter; carries on past failures
  --dry-run         Fetch, parse and show what the import would do; writes nothing
  --health          Fetch the index pages and run the health check only
  --diff            Print the outcome of every row
  -h, --help        Show this help

Sources with an adapter: ${listAdapters().map((a) => a.sourceCode).join(', ')}`;

const LIST_LIMIT = 10;

function list(title: string, items: string[]): void {
  if (items.length === 0) return;
  const shown = items.slice(0, LIST_LIMIT).join('; ');
  console.log(`  ${title} (${items.length}): ${shown}${items.length > LIST_LIMIT ? `; ... ${items.length - LIST_LIMIT} more` : ''}`);
}

function report(adapter: SourceAdapter, r: RefreshResult, diff: boolean): void {
  if (r.error) {
    console.log(`${adapter.label}: FAILED: ${r.error}${r.batchId ? ` (batch #${r.batchId})` : ''}`);
    return;
  }
  const p = r.plan!;
  const verb = r.status === 'DRY_RUN' ? 'would import' : 'imported';
  console.log(
    `${adapter.label}: fetched ${r.productsListed} products (${r.pagesFetched} pages), ` +
      `parsed ${r.recordsParsed} records, matched ${r.matched} -> ${verb} ${p.recordsCreated} created, ` +
      `${p.recordsUpdated} updated, ${p.recordsSkipped} skipped, ${p.recordsVerified} skipped_verified, ` +
      `${p.errors.length} errors${r.batchId ? ` (batch #${r.batchId}, ${r.status})` : ''}`,
  );
  if (diff) {
    for (const row of p.rows) {
      const detail = row.error ?? row.changes?.join('; ');
      console.log(`  row ${row.row}  ${row.status.padEnd(13)}  ${row.name || 'unknown'}${detail ? `  (${detail})` : ''}`);
    }
  } else {
    for (const row of p.rows.filter((x) => x.status === 'update' || x.status === 'create' || (x.changes ?? []).length > 0)) {
      console.log(`  ${row.status} ${row.name}: ${row.changes?.join('; ') ?? ''}`);
    }
    for (const err of p.errors) console.log(`  error: row ${err.row} (${err.name || 'unknown'}): ${err.error}`);
  }
  if (r.status !== 'DRY_RUN') console.log(`  lastSyncedAt set on ${r.touched} unchanged medicines`);
  list('new on source, not imported', r.newOnSource);
  list('missing from source', r.missingFromSource);
  list('skipped by the parser', r.skipped.map((s) => `${s.name}: ${s.reason}`));
  console.log(`  CSV: ${r.csvPath}`);
}

async function main(): Promise<void> {
  let v: { source?: string; all?: boolean; 'dry-run'?: boolean; health?: boolean; diff?: boolean; help?: boolean };
  try {
    v = parseArgs({
      options: {
        source: { type: 'string' },
        all: { type: 'boolean' },
        'dry-run': { type: 'boolean' },
        health: { type: 'boolean' },
        diff: { type: 'boolean' },
        help: { type: 'boolean', short: 'h' },
      },
    }).values;
  } catch (e) {
    console.error(`Error: ${e instanceof Error ? e.message : e}\n\n${USAGE}`);
    process.exitCode = 1;
    return;
  }
  if (v.help || (!v.source && !v.all) || (v.source && v.all)) {
    console.log(USAGE);
    process.exitCode = v.help ? 0 : 1;
    return;
  }

  let adapters: SourceAdapter[];
  if (v.all) {
    adapters = listAdapters();
  } else {
    const adapter = getAdapter(v.source!);
    if (!adapter) {
      console.error(`No adapter for source "${v.source}". Available: ${listAdapters().map((a) => a.sourceCode).join(', ')}`);
      process.exitCode = 1;
      return;
    }
    adapters = [adapter];
  }

  const prisma = new PrismaService();
  const service = new RefreshService(prisma, new ImportService(prisma));
  let failed = 0;
  try {
    for (const adapter of adapters) {
      if (v.health) {
        const h = await service.health(adapter);
        console.log(`${h.ok ? 'OK  ' : 'FAIL'}  ${adapter.sourceCode.padEnd(22)} ${h.message}`);
        if (!h.ok) failed++;
        continue;
      }
      try {
        const r = await service.refresh(adapter, { dryRun: v['dry-run'] });
        report(adapter, r, v.diff ?? false);
        if (r.error || r.status === 'FAILED') failed++;
      } catch (e) {
        failed++;
        console.error(`${adapter.label}: FAILED: ${e instanceof Error ? e.message : e}`);
      }
    }
    if (adapters.length > 1) {
      console.log(`${adapters.length - failed} of ${adapters.length} sources ${v.health ? 'healthy' : 'refreshed'}${failed ? `; ${failed} failed` : ''}`);
    }
    process.exitCode = failed > 0 ? 1 : 0;
  } finally {
    await prisma.$disconnect();
  }
}

main();
