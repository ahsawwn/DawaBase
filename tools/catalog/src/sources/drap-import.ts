import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { databaseUrl, describeDatabase, withDb } from '../db';
import { paths, pad, REPO_ROOT } from '../paths';
import { getRun, latestRun, openStaging } from '../staging';
import { batchPrefix, exportRunName } from './drap-export';
import { DRAP_SOURCE_CODE } from './drap-normalize';
import { SOURCE } from './drap-price';

/**
 * import:drap: loads exported parts with the existing importer, one
 * `pnpm --filter api run data:import <part> --batch-name <label>` per part.
 *
 * Resumable: a part whose batch label already has a SUCCEEDED ImportBatch is
 * skipped. The run stops at the first part that doesn't end SUCCEEDED
 * (PARTIAL or FAILED), so row errors are looked at before going on.
 * This command never writes to the database itself; data:import does.
 */

export function parsePartRange(spec: string | null, total: number): number[] {
  if (spec === null) return Array.from({ length: total }, (_, i) => i + 1);
  const m = spec.match(/^(\d+)(?:-(\d+))?$/);
  if (!m) throw new Error('--parts needs N or A-B, e.g. 1 or 2-26');
  const from = Number(m[1]);
  const to = Number(m[2] ?? m[1]);
  if (from < 1 || to < from || to > total) throw new Error(`--parts must be within 1-${total}`);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

interface BatchRow {
  id: number;
  label: string;
  status: string;
  recordsRead: number;
  recordsCreated: number;
  recordsUpdated: number;
  recordsSkipped: number;
}

async function batchesByLabel(labels: string[]): Promise<Map<string, BatchRow[]>> {
  return withDb(async (db) => {
    const res = await db.query<BatchRow>(
      `SELECT id, label, status::text AS status, "recordsRead", "recordsCreated", "recordsUpdated", "recordsSkipped"
         FROM "ImportBatch" WHERE label = ANY($1) ORDER BY id`,
      [labels],
    );
    const out = new Map<string, BatchRow[]>();
    for (const r of res.rows) out.set(r.label, [...(out.get(r.label) ?? []), r]);
    return out;
  });
}

export async function main(argv: string[]): Promise<number> {
  const list = argv.filter((a) => a !== '--');
  let date: string | null = null;
  let parts: string | null = null;
  for (let i = 0; i < list.length; i++) {
    if (list[i] === '--date') date = list[++i] ?? null;
    else if (list[i] === '--parts') parts = list[++i] ?? null;
    else if (list[i] === '-h' || list[i] === '--help') {
      console.log('Usage: pnpm --filter catalog run import:drap [-- --parts N|A-B] [--date YYYY-MM-DD]');
      return 0;
    } else throw new Error(`unknown option ${list[i]}`);
  }

  const db = openStaging();
  const run = date ? getRun(db, SOURCE, date) : latestRun(db, SOURCE);
  if (!run) throw new Error(`no ${SOURCE} run${date ? ` on ${date}` : ''}`);
  const dir = paths.exportsDir(exportRunName(run));
  const files = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => /-part-\d{3}\.csv$/.test(f)).sort()
    : [];
  if (files.length === 0) throw new Error(`no exported parts in ${dir}; run export:drap first`);
  const wanted = parsePartRange(parts, files.length);
  const label = (n: number) => `${batchPrefix(run)}-part-${pad(n, 3)}`;

  console.log(`importing into ${describeDatabase(databaseUrl())}: parts ${wanted[0]}-${wanted[wanted.length - 1]} of ${files.length}`);
  const existing = await batchesByLabel(wanted.map(label));

  for (const n of wanted) {
    const file = paths.exportPart(exportRunName(run), DRAP_SOURCE_CODE, run.run_date, n);
    const name = label(n);
    const done = (existing.get(name) ?? []).find((b) => b.status === 'SUCCEEDED');
    if (done) {
      console.log(`part ${pad(n, 3)}: already imported (batch #${done.id}, SUCCEEDED); skipped`);
      continue;
    }
    console.log(`part ${pad(n, 3)}: ${path.relative(REPO_ROOT, file).split(path.sep).join('/')} → batch ${name}`);
    // One quoted command line: pnpm is a .cmd script on Windows and needs a shell.
    const quote = (arg: string) => `"${arg.replace(/"/g, '\\"')}"`;
    const command = ['pnpm', '--silent', '--filter', 'api', 'run', 'data:import', quote(file), '--batch-name', quote(name)].join(' ');
    const res = spawnSync(command, { cwd: REPO_ROOT, stdio: 'inherit', shell: true });
    const after = (await batchesByLabel([name])).get(name) ?? [];
    const batch = after[after.length - 1];
    if (res.status !== 0 || !batch || batch.status !== 'SUCCEEDED') {
      console.error(
        `STOPPED at part ${pad(n, 3)}: data:import exit ${res.status}, batch ${batch ? `#${batch.id} ${batch.status}` : 'missing'}`,
      );
      return 1;
    }
  }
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
