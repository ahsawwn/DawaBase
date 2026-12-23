import { Injectable, NotFoundException } from '@nestjs/common';
import { ImportBatchStatus } from '@prisma/client';
import { automatedSourceCodes } from '../adapters/register-adapters';
import { healthStatus, staleWhere } from '../common/freshness';
import { PrismaService } from '../prisma/prisma.service';
import { PaginatedResponse } from '../common/dto/paginated.dto';
import { SourceDetailResponseDto, SourceResponseDto } from './dto/source-response.dto';

type Freshness = Pick<
  SourceResponseDto,
  'automated' | 'lastFetchedAt' | 'lastError' | 'lastErrorAt' | 'healthStatus' | 'staleMedicineCount'
>;

const FINISHED: ImportBatchStatus[] = [ImportBatchStatus.SUCCEEDED, ImportBatchStatus.PARTIAL, ImportBatchStatus.FAILED];

@Injectable()
export class SourcesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<PaginatedResponse<SourceResponseDto>> {
    const [sources, total] = await this.prisma.$transaction([
      this.prisma.dataSource.findMany({
        orderBy: { code: 'asc' },
        include: { _count: { select: { medicines: true } } },
      }),
      this.prisma.dataSource.count(),
    ]);
    const freshness = await this.freshness(sources.map((s) => ({ id: s.id, code: s.code })));

    const items: SourceResponseDto[] = sources.map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      description: s.description,
      homepageUrl: s.homepageUrl,
      licenseType: s.licenseType,
      isTrusted: s.isTrusted,
      medicineCount: s._count.medicines,
      ...freshness.get(s.id)!,
    }));

    return { items, total, limit: total, offset: 0, hasMore: false };
  }

  async findByCode(code: string): Promise<SourceDetailResponseDto> {
    const source = await this.prisma.dataSource.findUnique({
      where: { code },
      include: {
        medicines: {
          select: { id: true, name: true, strength: true, dosageForm: true, verified: true },
          orderBy: [{ name: 'asc' }, { id: 'asc' }],
        },
        _count: { select: { medicines: true } },
      },
    });
    if (!source) {
      throw new NotFoundException(`DataSource with code ${code} not found`);
    }
    const freshness = await this.freshness([{ id: source.id, code: source.code }]);

    return {
      id: source.id,
      code: source.code,
      name: source.name,
      description: source.description,
      homepageUrl: source.homepageUrl,
      licenseType: source.licenseType,
      isTrusted: source.isTrusted,
      medicineCount: source._count.medicines,
      ...freshness.get(source.id)!,
      medicines: source.medicines,
    };
  }

  /** Freshness and health, derived from ImportBatch and Medicine.lastSyncedAt (no stored state). */
  private async freshness(sources: Array<{ id: number; code: string }>): Promise<Map<number, Freshness>> {
    const now = new Date();
    const ids = sources.map((s) => s.id);
    const automated = automatedSourceCodes();

    const [lastSucceeded, stale, latest, lastFailed] = await Promise.all([
      this.prisma.importBatch.groupBy({
        by: ['sourceId'],
        where: { sourceId: { in: ids }, status: ImportBatchStatus.SUCCEEDED },
        _max: { completedAt: true },
      }),
      this.prisma.medicine.groupBy({
        by: ['sourceId'],
        where: { sourceId: { in: ids }, ...staleWhere(now) },
        _count: { _all: true },
      }),
      Promise.all(
        ids.map((id) =>
          this.prisma.importBatch.findFirst({
            where: { sourceId: id, status: { in: FINISHED } },
            orderBy: [{ completedAt: 'desc' }, { id: 'desc' }],
            select: { status: true, completedAt: true },
          }),
        ),
      ),
      Promise.all(
        ids.map((id) =>
          this.prisma.importBatch.findFirst({
            where: { sourceId: id, status: ImportBatchStatus.FAILED },
            orderBy: [{ completedAt: 'desc' }, { id: 'desc' }],
            select: { completedAt: true, errorLog: true },
          }),
        ),
      ),
    ]);

    const result = new Map<number, Freshness>();
    sources.forEach((s, i) => {
      const failed = lastFailed[i];
      const firstError = Array.isArray(failed?.errorLog) ? (failed.errorLog[0] as { error?: unknown } | undefined) : undefined;
      result.set(s.id, {
        automated: automated.has(s.code),
        lastFetchedAt: lastSucceeded.find((g) => g.sourceId === s.id)?._max.completedAt ?? null,
        lastError: failed ? (typeof firstError?.error === 'string' ? firstError.error : 'import failed') : null,
        lastErrorAt: failed?.completedAt ?? null,
        healthStatus: healthStatus(latest[i], now),
        staleMedicineCount: (stale.find((g) => g.sourceId === s.id)?._count as { _all: number } | undefined)?._all ?? 0,
      });
    });
    return result;
  }
}
