// Freshness thresholds (ADR-0008). Read at call time so tests and
// deployments can change them through the environment.
import { Prisma } from '@prisma/client';

const DAY_MS = 24 * 60 * 60 * 1000;

function days(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

/** A medicine is stale when it hasn't been synced for this many days (default 30). */
export const syncStaleDays = () => days('SYNC_STALE_DAYS', 30);

/** A source's health is WARN when its last good batch is older than this (default 8). */
export const sourceHealthWarnDays = () => days('SOURCE_HEALTH_WARN_DAYS', 8);

/** Medicines never synced, or synced before the stale cutoff. */
export function staleWhere(now: Date = new Date()): Prisma.MedicineWhereInput {
  const cutoff = new Date(now.getTime() - syncStaleDays() * DAY_MS);
  return { OR: [{ lastSyncedAt: null }, { lastSyncedAt: { lt: cutoff } }] };
}

export type HealthStatus = 'OK' | 'WARN' | 'FAIL' | 'UNKNOWN';

/**
 * OK: the last batch succeeded within SOURCE_HEALTH_WARN_DAYS.
 * WARN: it succeeded longer ago, or only partly (some rows failed).
 * FAIL: the last batch failed. UNKNOWN: the source has no batch.
 */
export function healthStatus(
  last: { status: string; completedAt: Date | null } | null,
  now: Date = new Date(),
): HealthStatus {
  if (!last) return 'UNKNOWN';
  if (last.status === 'FAILED') return 'FAIL';
  if (last.status === 'PARTIAL') return 'WARN';
  const age = now.getTime() - (last.completedAt?.getTime() ?? 0);
  return age <= sourceHealthWarnDays() * DAY_MS ? 'OK' : 'WARN';
}
