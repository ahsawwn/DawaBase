#!/usr/bin/env tsx
// DawaBase CSV import CLI
// Usage: pnpm --filter api import <path-to-csv>
// See docs/importing.md for the CSV format.

import { PrismaService } from '../src/prisma/prisma.service';
import { ImportService } from '../src/import/import.service';

function printUsage(): void {
  console.log('Usage: pnpm --filter api import <path-to-csv>');
  console.log('See docs/importing.md for the CSV format.');
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printUsage();
    process.exit(args.length === 0 ? 1 : 0);
  }

  const filePath = args[0];
  const prisma = new PrismaService();
  const importService = new ImportService(prisma);

  try {
    const result = await importService.importFile(filePath);
    console.log(
      `Imported ${result.recordsCreated} created, ${result.recordsUpdated} updated, ` +
        `${result.recordsSkipped} skipped, ${result.recordsVerified} skipped_verified, ` +
        `${result.errors.length} errors (source: ${filePath})`,
    );
    console.log(`Batch #${result.batchId} — status: ${result.status}`);
    if (result.errors.length > 0) {
      for (const err of result.errors) {
        console.log(`  row ${err.row} (${err.name ?? 'unknown'}): ${err.error}`);
      }
    }
    process.exitCode = result.status === 'FAILED' ? 1 : 0;
  } catch (e) {
    console.error('Import failed:', e instanceof Error ? e.message : e);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
