import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginatedResponse } from '../common/dto/paginated.dto';
import { SourceDetailResponseDto, SourceResponseDto } from './dto/source-response.dto';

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

    const items: SourceResponseDto[] = sources.map((s) => ({
      id: s.id,
      code: s.code,
      name: s.name,
      description: s.description,
      homepageUrl: s.homepageUrl,
      licenseType: s.licenseType,
      isTrusted: s.isTrusted,
      medicineCount: s._count.medicines,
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

    return {
      id: source.id,
      code: source.code,
      name: source.name,
      description: source.description,
      homepageUrl: source.homepageUrl,
      licenseType: source.licenseType,
      isTrusted: source.isTrusted,
      medicineCount: source._count.medicines,
      medicines: source.medicines,
    };
  }
}
