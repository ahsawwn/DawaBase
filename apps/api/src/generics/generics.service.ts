import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginatedResponse } from '../common/dto/paginated.dto';
import {
  GenericDetailResponseDto,
  GenericResponseDto,
} from './dto/generic-response.dto';

/**
 * The fields the API serves. The pharmacy text columns (indications,
 * sideEffects and their sources) stay out until the sources' terms are settled.
 */
const GENERIC_FIELDS = {
  id: true,
  name: true,
  description: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class GenericsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<PaginatedResponse<GenericResponseDto>> {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.generic.findMany({ select: GENERIC_FIELDS, orderBy: { name: 'asc' } }),
      this.prisma.generic.count(),
    ]);
    return { items, total, limit: total, offset: 0, hasMore: false };
  }

  async findById(id: number): Promise<GenericDetailResponseDto> {
    const generic = await this.prisma.generic.findUnique({
      where: { id },
      select: {
        ...GENERIC_FIELDS,
        medicines: {
          select: { id: true, name: true, strength: true, dosageForm: true, verified: true },
          orderBy: [{ name: 'asc' }, { id: 'asc' }],
        },
      },
    });
    if (!generic) {
      throw new NotFoundException(`Generic with id ${id} not found`);
    }
    return generic;
  }
}
