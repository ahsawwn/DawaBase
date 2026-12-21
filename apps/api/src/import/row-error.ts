import { Prisma } from '@prisma/client';

/** A problem with the row itself. The message is written by us, so it is
 * safe to store and show publicly. */
export class RowValidationError extends Error {}

// Prisma's P2xxx codes are documented query errors, apart from P2010, which
// wraps the raw database message.
const DOCUMENTED_QUERY_ERROR = /^P2\d{3}$/;
const RAW_QUERY_FAILED = 'P2010';

// Backstop for a documented error that still carries internals: a URL,
// a file path or a database server error.
const INTERNAL_DETAIL = /:\/\/|[A-Za-z]:\\|(^|[\s"'`(])\/[\w.-]+\/|ConnectorError|PostgresError/;

const MAX_LENGTH = 300;

/** Message to store in ImportBatch.errorLog, which the public API serves. */
export function publicRowError(e: unknown, row: number): string {
  if (e instanceof RowValidationError) return truncate(e.message);

  if (
    e instanceof Prisma.PrismaClientKnownRequestError &&
    DOCUMENTED_QUERY_ERROR.test(e.code) &&
    e.code !== RAW_QUERY_FAILED
  ) {
    // The full message starts with the calling file and its source code; the
    // description is the last line.
    const description = e.message.trim().split('\n').pop()!.trim();
    if (!INTERNAL_DETAIL.test(description)) return truncate(`${description} (${e.code})`);
  }

  return `Database error while processing row ${row}. Contact maintainers with the batch id.`;
}

function truncate(message: string): string {
  return message.length > MAX_LENGTH ? `${message.slice(0, MAX_LENGTH - 1)}…` : message;
}
