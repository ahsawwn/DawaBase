import { Client } from 'pg';
import { databaseUrl, describeDatabase } from '../db';
import { localDatabaseUrl, planGenericTexts, readWantedTexts, TEXT_COLUMNS, type CurrentGeneric } from '../generic-texts';
import { openStaging } from '../staging';

/**
 * Writes the pharmacy text chosen by `match` (staging generic_texts) to the
 * DawaBase Generic columns: indications, sideEffects and their sources.
 *
 *   pnpm --filter catalog run apply:generic-texts [-- --dry-run]
 *
 * Local only: it refuses any database host but localhost, because the
 * Dawaai and DVAGO terms are not settled yet. It touches only those six
 * columns (and updatedAt on the rows it changes), all in one transaction.
 */

const quoted = (c: string) => `"${c}"`;

async function readCurrent(client: Client): Promise<CurrentGeneric[]> {
  const res = await client.query(`SELECT id, name, ${TEXT_COLUMNS.map(quoted).join(', ')} FROM "Generic" ORDER BY id`);
  return res.rows as CurrentGeneric[];
}

async function counts(client: Client): Promise<Record<string, number>> {
  const res = await client.query(
    `SELECT count(*) FILTER (WHERE "indications" IS NOT NULL)::int AS indications,
            count(*) FILTER (WHERE "sideEffects" IS NOT NULL)::int AS "sideEffects",
            count(*) FILTER (WHERE "indications" IS NOT NULL OR "sideEffects" IS NOT NULL)::int AS generics,
            (SELECT count(*)::int FROM "Medicine" m JOIN "Generic" g ON g.id = m."genericId"
              WHERE g."indications" IS NOT NULL OR g."sideEffects" IS NOT NULL) AS medicines
       FROM "Generic"`,
  );
  return res.rows[0];
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const wanted = readWantedTexts(openStaging());
  if (wanted.length === 0) throw new Error('staging has no generic texts: run match first');

  const url = localDatabaseUrl(databaseUrl());
  console.log(`DawaBase (${dryRun ? 'dry run, read-only' : 'write'}): ${describeDatabase(url)}`);
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    if (dryRun) await client.query('SET default_transaction_read_only = on');
    console.log('before:', JSON.stringify(await counts(client)));

    const plan = planGenericTexts(wanted, await readCurrent(client));
    const kinds = { set: 0, change: 0, clear: 0 };
    for (const u of plan.updates) kinds[u.kind]++;
    console.log(`staging texts for ${wanted.length} generics; updates ${JSON.stringify(kinds)}, unchanged ${plan.unchanged}, missing ${plan.missing.length}`);
    for (const m of plan.missing.slice(0, 10)) {
      console.log(`  missing: staging generic ${m.genericId} "${m.genericName}" is ${m.found === null ? 'not in DawaBase' : `"${m.found}" in DawaBase`}`);
    }
    if (plan.missing.length > 0) {
      throw new Error('staging and DawaBase disagree on generic ids: run match again against this database, then retry');
    }
    if (dryRun) {
      console.log('dry run: nothing written');
      return;
    }

    const sets = TEXT_COLUMNS.map((c, i) => `${quoted(c)} = $${i + 2}`).join(', ');
    await client.query('BEGIN');
    try {
      for (const u of plan.updates) {
        await client.query(`UPDATE "Generic" SET ${sets}, "updatedAt" = now() WHERE id = $1`, [u.id, ...TEXT_COLUMNS.map((c) => u.text[c])]);
      }
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    }
    console.log(`wrote ${plan.updates.length} generics`);
    console.log('after: ', JSON.stringify(await counts(client)));
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
