// Prerequisite: `pnpm --filter api exec prisma db seed` has been run
// against the dev DB. Tests assert behaviour, not exact counts.
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalExceptionFilter } from '../src/common/filters/http-exception.filter';

describe('DawaBase API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.setGlobalPrefix('v1', { exclude: ['docs'] });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('meta', () => {
    it('GET /v1 returns metadata', async () => {
      const res = await request(app.getHttpServer()).get('/v1').expect(200);
      expect(res.body).toMatchObject({ name: 'DawaBase API' });
    });
    it('GET /v1/health reports db up', async () => {
      const res = await request(app.getHttpServer()).get('/v1/health').expect(200);
      expect(res.body).toMatchObject({ status: 'ok', db: 'up' });
    });
  });

  describe('medicines', () => {
    it('list returns paginated envelope', async () => {
      const res = await request(app.getHttpServer()).get('/v1/medicines?limit=5').expect(200);
      expect(res.body).toHaveProperty('items');
      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('hasMore');
      expect(Array.isArray(res.body.items)).toBe(true);
    });
    it('search by q=panadol returns at least 1', async () => {
      const res = await request(app.getHttpServer()).get('/v1/medicines?q=panadol').expect(200);
      expect(res.body.items.length).toBeGreaterThan(0);
      expect(res.body.items.some((m: any) => /panadol/i.test(m.name))).toBe(true);
    });
    it('sort by pricePkr desc works', async () => {
      const res = await request(app.getHttpServer())
        .get('/v1/medicines?sort=pricePkr&order=desc&limit=3')
        .expect(200);
      expect(res.body.items.length).toBeGreaterThan(0);
    });
    it('invalid sort returns 400 with error envelope', async () => {
      const res = await request(app.getHttpServer()).get('/v1/medicines?sort=invalid').expect(400);
      expect(res.body).toHaveProperty('error.code');
      expect(res.body).toHaveProperty('requestId');
    });
    it('non-existent id returns 404 with error envelope', async () => {
      const res = await request(app.getHttpServer()).get('/v1/medicines/999999').expect(404);
      expect(res.body.error.code).toBeDefined();
    });
  });

  describe('generics / categories / manufacturers', () => {
    it('generics list returns paginated envelope', async () => {
      const res = await request(app.getHttpServer()).get('/v1/generics').expect(200);
      expect(res.body).toHaveProperty('items');
      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('hasMore');
    });
    it('generics list and detail do not serve the pharmacy text columns', async () => {
      const hidden = [
        'indications',
        'indicationsSource',
        'indicationsSourceUrl',
        'sideEffects',
        'sideEffectsSource',
        'sideEffectsSourceUrl',
      ];
      const list = await request(app.getHttpServer()).get('/v1/generics').expect(200);
      expect(list.body.items.length).toBeGreaterThan(0);
      const first = list.body.items[0];
      for (const key of hidden) expect(first).not.toHaveProperty(key);
      expect(Object.keys(first).sort()).toEqual(['createdAt', 'description', 'id', 'name', 'updatedAt']);
      const detail = await request(app.getHttpServer()).get(`/v1/generics/${first.id}`).expect(200);
      for (const key of hidden) expect(detail.body).not.toHaveProperty(key);
      expect(detail.body).toHaveProperty('medicines');
    });
    it('generics :id returns 404 for nonexistent', async () => {
      await request(app.getHttpServer()).get('/v1/generics/999999').expect(404);
    });
    it('categories list returns paginated envelope', async () => {
      const res = await request(app.getHttpServer()).get('/v1/categories').expect(200);
      expect(res.body).toHaveProperty('items');
      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('hasMore');
    });
    it('categories :id returns 404 for nonexistent', async () => {
      await request(app.getHttpServer()).get('/v1/categories/999999').expect(404);
    });
    it('manufacturers list returns paginated envelope', async () => {
      const res = await request(app.getHttpServer()).get('/v1/manufacturers').expect(200);
      expect(res.body).toHaveProperty('items');
      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('hasMore');
    });
    it('manufacturers :id returns 404 for nonexistent', async () => {
      await request(app.getHttpServer()).get('/v1/manufacturers/999999').expect(404);
    });
  });

  describe('search', () => {
    it('unified search returns mixed results', async () => {
      const res = await request(app.getHttpServer()).get('/v1/search?q=pan').expect(200);
      expect(Array.isArray(res.body.results)).toBe(true);
      expect(res.body.results.length).toBeGreaterThan(0);
    });
    it('min length q returns 400', async () => {
      await request(app.getHttpServer()).get('/v1/search?q=p').expect(400);
    });
  });

  describe('rate limiting', () => {
    it('medicines response includes ratelimit headers', async () => {
      const res = await request(app.getHttpServer()).get('/v1/medicines?limit=1').expect(200);
      expect(res.headers['x-ratelimit-limit']).toBeDefined();
    });
    it('health is exempt from ratelimit headers', async () => {
      const res = await request(app.getHttpServer()).get('/v1/health').expect(200);
      expect(res.headers['x-ratelimit-limit']).toBeUndefined();
    });
  });
});
