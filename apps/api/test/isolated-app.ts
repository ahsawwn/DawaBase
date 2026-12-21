// Runs a Nest app against its own temporary Postgres schema, so tests can
// assert exact counts without touching (or depending on) the dev data.
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { GlobalExceptionFilter } from '../src/common/filters/http-exception.filter';
import { ImportService, ImportSummary } from '../src/import/import.service';
import { PrismaService } from '../src/prisma/prisma.service';

const API_ROOT = join(__dirname, '..');

export interface IsolatedApp {
  app: INestApplication;
  prisma: PrismaService;
  importCsv(name: string, lines: string[], label?: string): Promise<ImportSummary>;
  seed(): void;
  seedSources(): void;
  clearCache(): Promise<void>;
  close(): Promise<void>;
}

export async function createIsolatedApp(): Promise<IsolatedApp> {
  const envFile = join(API_ROOT, '.env');
  if (!process.env.DATABASE_URL && existsSync(envFile)) process.loadEnvFile(envFile);

  const schema = `e2e_${randomBytes(6).toString('hex')}`;
  const url = new URL(process.env.DATABASE_URL!);
  url.searchParams.set('schema', schema);
  // Jest gives every test file its own process.env, so this stays local.
  process.env.DATABASE_URL = url.toString();

  const run = (cli: string, ...args: string[]) =>
    execFileSync(process.execPath, [require.resolve(cli), ...args], {
      cwd: API_ROOT,
      env: process.env,
      stdio: 'pipe',
    });
  run('prisma/build/index.js', 'migrate', 'deploy');

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
  );
  app.useGlobalFilters(new GlobalExceptionFilter());
  app.setGlobalPrefix('v1', { exclude: ['docs'] });
  await app.init();

  const prisma = app.get(PrismaService);
  const tmpDir = mkdtempSync(join(tmpdir(), 'dawabase-isolated-e2e-'));

  return {
    app,
    prisma,
    importCsv: (name, lines, label) => {
      const file = join(tmpDir, name);
      writeFileSync(file, lines.join('\n'), 'utf-8');
      return app.get(ImportService).importFile(file, { label });
    },
    seed: () => void run('tsx/cli', 'prisma/seed.ts'),
    seedSources: () => void run('tsx/cli', 'prisma/seed-sources.ts'),
    clearCache: () => app.get(CACHE_MANAGER).reset(),
    close: async () => {
      await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
      rmSync(tmpDir, { recursive: true, force: true });
      await app.close();
    },
  };
}
