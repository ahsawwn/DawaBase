#!/usr/bin/env tsx
// DawaBase verification CLI
// Usage:
//   pnpm --filter api verify <medicineId> --by=<initials>
//   pnpm --filter api verify --batch=<batchId> --by=<initials>
// Marks medicines as verified (sets verified=true, verifiedAt=now, verifiedBy)
// or unverified (--unverify).

import { PrismaService } from '../src/prisma/prisma.service';

function printUsage(): void {
  console.log('Usage:');
  console.log('  pnpm --filter api verify <medicineId> --by=<initials> [--unverify]');
  console.log('  pnpm --filter api verify --batch=<batchId> --by=<initials> [--unverify]');
}

interface ParsedArgs {
  id?: number;
  batchId?: number;
  by?: string;
  unverify: boolean;
}

function parseArgs(argv: string[]): ParsedArgs {
  const result: ParsedArgs = { unverify: false };
  for (const arg of argv) {
    if (arg === '--unverify') {
      result.unverify = true;
    } else if (arg.startsWith('--batch=')) {
      result.batchId = Number(arg.slice('--batch='.length));
    } else if (arg.startsWith('--by=')) {
      result.by = arg.slice('--by='.length);
    } else if (!arg.startsWith('--')) {
      result.id = Number(arg);
    }
  }
  return result;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printUsage();
    process.exit(args.length === 0 ? 1 : 0);
  }

  const parsed = parseArgs(args);

  if (!parsed.by) {
    console.error('Error: --by=<initials> is required');
    printUsage();
    process.exitCode = 1;
    return;
  }

  if (parsed.id === undefined && parsed.batchId === undefined) {
    console.error('Error: provide a medicine id or --batch=<batchId>');
    printUsage();
    process.exitCode = 1;
    return;
  }

  if (parsed.id !== undefined && Number.isNaN(parsed.id)) {
    console.error('Error: medicine id must be a number');
    process.exitCode = 1;
    return;
  }

  if (parsed.batchId !== undefined && Number.isNaN(parsed.batchId)) {
    console.error('Error: --batch must be a number');
    process.exitCode = 1;
    return;
  }

  const prisma = new PrismaService();

  try {
    const verified = !parsed.unverify;
    const data = {
      verified,
      verifiedAt: verified ? new Date() : null,
      verifiedBy: verified ? parsed.by : null,
    };

    let ids: number[];
    if (parsed.batchId !== undefined) {
      const batch = await prisma.importBatch.findUnique({
        where: { id: parsed.batchId },
      });
      if (!batch) {
        console.error(`Error: batch ${parsed.batchId} not found`);
        process.exitCode = 1;
        return;
      }
      const medicines = await prisma.medicine.findMany({
        where: {
          lastSyncedAt: {
            gte: batch.startedAt,
            lte: batch.completedAt ?? new Date(),
          },
        },
        select: { id: true },
      });
      ids = medicines.map((m) => m.id);
      if (ids.length === 0) {
        console.log(`No medicines found to ${verified ? 'verify' : 'unverify'} for batch ${parsed.batchId}`);
        return;
      }
      await prisma.medicine.updateMany({ where: { id: { in: ids } }, data });
    } else {
      const id = parsed.id as number;
      const existing = await prisma.medicine.findUnique({ where: { id } });
      if (!existing) {
        console.error(`Error: medicine ${id} not found`);
        process.exitCode = 1;
        return;
      }
      await prisma.medicine.update({ where: { id }, data });
      ids = [id];
    }

    console.log(`${verified ? 'Verified' : 'Unverified'} ${ids.length} medicine(s): ${ids.join(', ')}`);
  } catch (e) {
    console.error('Verify failed:', e instanceof Error ? e.message : e);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
