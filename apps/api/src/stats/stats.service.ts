import { Injectable } from '@nestjs/common';
import { ImportBatchStatus, Prisma } from '@prisma/client';
import { staleWhere } from '../common/freshness';
import { PrismaService } from '../prisma/prisma.service';
import { StatsResponseDto } from './dto/stats-response.dto';

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async get(): Promise<StatsResponseDto> {
    // One snapshot, so the breakdowns always add up to the total.
    const [medicines, verified, sources, unsourced, categories, uncategorised, forms, lastImport, staleCount, lastRefresh] =
      await this.prisma.$transaction(
        [
          this.prisma.medicine.count(),
          this.prisma.medicine.count({ where: { verified: true } }),
          this.prisma.dataSource.findMany({
            where: { medicines: { some: {} } },
            select: { code: true, name: true, _count: { select: { medicines: true } } },
          }),
          this.prisma.medicine.count({ where: { sourceId: null } }),
          this.prisma.category.findMany({
            where: { medicines: { some: {} } },
            select: { name: true, _count: { select: { medicines: true } } },
          }),
          this.prisma.medicine.count({ where: { categoryId: null } }),
          this.prisma.medicine.groupBy({
            by: ['dosageForm'],
            orderBy: { dosageForm: 'asc' },
            _count: { _all: true },
          }),
          this.prisma.importBatch.findFirst({
            orderBy: [{ startedAt: 'desc' }, { id: 'desc' }],
            select: {
              id: true,
              label: true,
              status: true,
              completedAt: true,
              recordsCreated: true,
              recordsUpdated: true,
            },
          }),
          this.prisma.medicine.count({ where: staleWhere() }),
          this.prisma.importBatch.aggregate({
            where: { status: ImportBatchStatus.SUCCEEDED },
            _max: { completedAt: true },
          }),
        ],
        { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
      );

    const bySource: StatsResponseDto['bySource'] = sources.map((s) => ({
      sourceCode: s.code,
      sourceName: s.name,
      count: s._count.medicines,
    }));
    if (unsourced > 0) bySource.push({ sourceCode: null, sourceName: null, count: unsourced });

    const byCategory: StatsResponseDto['byCategory'] = categories.map((c) => ({
      categoryName: c.name,
      count: c._count.medicines,
    }));
    if (uncategorised > 0) byCategory.push({ categoryName: null, count: uncategorised });

    const byDosageForm = forms.map((f) => ({
      form: f.dosageForm,
      count: (f._count as { _all: number })._all,
    }));

    return {
      medicines,
      verified,
      unverified: medicines - verified,
      bySource: largestFirst(bySource, (s) => s.sourceCode),
      byCategory: largestFirst(byCategory, (c) => c.categoryName),
      byDosageForm: largestFirst(byDosageForm, (f) => f.form),
      lastImport,
      staleCount,
      lastRefreshAt: lastRefresh._max.completedAt ?? null,
    };
  }
}

function largestFirst<T extends { count: number }>(items: T[], key: (item: T) => string | null): T[] {
  return items.sort((a, b) => b.count - a.count || (key(a) ?? '').localeCompare(key(b) ?? ''));
}
