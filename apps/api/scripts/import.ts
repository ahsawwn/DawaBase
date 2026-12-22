#!/usr/bin/env tsx
// DawaBase CSV import CLI: a thin wrapper that parses flags and formats
// the result of ImportService. See docs/importing.md for the CSV format.

import { parseArgs } from 'node:util';
import { PrismaService } from '../src/prisma/prisma.service';
import { ImportPlan, ImportService } from '../src/import/import.service';

const USAGE = `Usage: pnpm --filter api run data:import <csv-path> [options]

The path is relative to apps/api.

Options:
  --dry-run              Show what would happen; writes nothing
  --diff                 Print the outcome of every row (still imports,
                         unless combined with --dry-run)
  --strict               Roll back the whole import on the first error
  --batch-name <label>   Label stored on the ImportBatch
  -h, --help             Show this help

See docs/importing.md for the CSV format.`;

function readArgs() {
  return parseArgs({
    allowPositionals: true,
    options: {
      'dry-run': { type: 'boolean' },
      diff: { type: 'boolean' },
      strict: { type: 'boolean' },
      'batch-name': { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
}

function printRows(plan: ImportPlan): void {
  for (const row of plan.rows) {
    const detail = row.error ?? row.changes?.join('; ');
    console.log(
      `  row ${row.row}  ${row.status.padEnd(13)}  ${row.name || 'unknown'}${detail ? `  (${detail})` : ''}`,
    );
  }
}

function printPlan(plan: ImportPlan, filePath: string, dryRun: boolean, diff: boolean): void {
  if (diff) printRows(plan);

  console.log(
    `${dryRun ? 'Dry run:' : 'Imported'} ${plan.recordsCreated} created, ${plan.recordsUpdated} updated, ` +
      `${plan.recordsSkipped} skipped, ${plan.recordsVerified} skipped_verified, ` +
      `${plan.errors.length} errors (source: ${filePath})`,
  );
  if (plan.aborted) {
    console.log(
      dryRun
        ? 'Strict mode: the import would abort at the first error; 0 rows would change.'
        : 'Strict mode: aborted at the first error; 0 rows changed.',
    );
  }
  if (!diff) {
    for (const err of plan.errors) {
      console.log(`  row ${err.row} (${err.name || 'unknown'}): ${err.error}`);
    }
  }
  for (const w of plan.warnings) {
    console.log(`  warning: row ${w.row} (${w.name || 'unknown'}): ${w.warning}`);
  }
}

async function main(): Promise<void> {
  let args: ReturnType<typeof readArgs>;
  try {
    args = readArgs();
  } catch (e) {
    console.error(`Error: ${e instanceof Error ? e.message : e}\n\n${USAGE}`);
    process.exitCode = 1;
    return;
  }

  const { values, positionals } = args;
  if (values.help || positionals.length !== 1) {
    console.log(USAGE);
    process.exitCode = values.help ? 0 : 1;
    return;
  }

  const filePath = positionals[0];
  const { strict, diff = false, 'dry-run': dryRun = false, 'batch-name': label } = values;
  const prisma = new PrismaService();
  const importService = new ImportService(prisma);

  try {
    if (dryRun) {
      const plan = await importService.planFile(filePath, { strict });
      printPlan(plan, filePath, true, diff);
      console.log(`Nothing was written. Expected status: ${plan.status}`);
      process.exitCode = plan.status === 'FAILED' ? 1 : 0;
    } else {
      const result = await importService.importFile(filePath, { strict, label });
      printPlan(result, filePath, false, diff);
      console.log(
        `Batch #${result.batchId}${label ? ` "${label}"` : ''} — status: ${result.status}`,
      );
      process.exitCode = result.status === 'FAILED' ? 1 : 0;
    }
  } catch (e) {
    console.error('Import failed:', e instanceof Error ? e.message : e);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
