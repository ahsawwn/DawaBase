// Seeds only the DataSource registry, with no demo medicines. Safe for
// production, and run on every start of the Docker image.
// Usage: pnpm --filter api seed:sources
import { PrismaClient } from '@prisma/client';
import { seedDataSources } from './data-sources';

const prisma = new PrismaClient();

async function main() {
  const count = await seedDataSources(prisma);
  // eslint-disable-next-line no-console
  console.log(`Seeded ${count} data sources.`);
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
