import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { MedicinesModule } from './medicines/medicines.module';
import { GenericsModule } from './generics/generics.module';
import { CategoriesModule } from './categories/categories.module';
import { ManufacturersModule } from './manufacturers/manufacturers.module';
import { SearchModule } from './search/search.module';
import { SourcesModule } from './sources/sources.module';
import { StatsModule } from './stats/stats.module';
import { ImportsModule } from './imports/imports.module';
import { ImportModule } from './import/import.module';
import { PrescriptionsModule } from './prescriptions/prescriptions.module';
import { TranscriptionsModule } from './transcriptions/transcriptions.module';
import { CommentsModule } from './comments/comments.module';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    CacheModule.register({
      isGlobal: true,
      ttl: Number(process.env.CACHE_TTL_MS) || 60_000,
    }),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60_000,
        limit: Number(process.env.RATE_LIMIT) || 100,
      },
    ]),
    PrismaModule,
    HealthModule,
    MedicinesModule,
    GenericsModule,
    CategoriesModule,
    ManufacturersModule,
    SearchModule,
    SourcesModule,
    ImportModule,
    ImportsModule,
    StatsModule,
    PrescriptionsModule,
    TranscriptionsModule,
    CommentsModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
