import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { staleWhere } from '../common/freshness';
import { PrismaService } from '../prisma/prisma.service';
import { PaginatedResponse } from '../common/dto/paginated.dto';
import { ListMedicinesDto, MEDICINE_SORT_FIELDS } from './dto/list-medicines.dto';
import { MedicineResponseDto } from './dto/medicine-response.dto';

const MEDICINE_INCLUDE = {
  generic: true,
  manufacturer: true,
  category: true,
  source: true,
} satisfies Prisma.MedicineInclude;

type MedicineWithRelations = Prisma.MedicineGetPayload<{
  include: typeof MEDICINE_INCLUDE;
}>;

@Injectable()
export class MedicinesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    dto: ListMedicinesDto,
  ): Promise<PaginatedResponse<MedicineResponseDto>> {
    const sort = dto.sort ?? 'name';
    if (!MEDICINE_SORT_FIELDS.includes(sort)) {
      throw new BadRequestException(`Invalid sort field: ${sort}`);
    }

    const where: Prisma.MedicineWhereInput = { isActive: true };

    if (dto.q) {
      where.OR = [
        { name: { contains: dto.q, mode: 'insensitive' } },
        { generic: { name: { contains: dto.q, mode: 'insensitive' } } },
        { manufacturer: { name: { contains: dto.q, mode: 'insensitive' } } },
      ];
    }
    if (dto.genericId !== undefined) where.genericId = dto.genericId;
    if (dto.manufacturerId !== undefined)
      where.manufacturerId = dto.manufacturerId;
    if (dto.categoryId !== undefined) where.categoryId = dto.categoryId;
    if (dto.dosageForm !== undefined) where.dosageForm = dto.dosageForm;
    if (dto.verified !== undefined) where.verified = dto.verified;
    if (dto.sourceId !== undefined) where.sourceId = dto.sourceId;
    if (dto.source !== undefined) where.source = { code: dto.source };
    // AND, because staleWhere and the text search both use OR.
    if (dto.stale === true) where.AND = [staleWhere()];

    const [medicines, total] = await this.prisma.$transaction([
      this.prisma.medicine.findMany({
        where,
        include: MEDICINE_INCLUDE,
        // None of the sort fields is unique, so add id as a tie-breaker; without
        // it, rows with equal values can repeat or go missing across pages.
        orderBy: [{ [sort]: dto.order ?? 'asc' }, { id: dto.order ?? 'asc' }],
        skip: dto.offset,
        take: dto.limit,
      }),
      this.prisma.medicine.count({ where }),
    ]);

    const items = medicines.map(toMedicineResponse);
    return {
      items,
      total,
      limit: dto.limit,
      offset: dto.offset,
      hasMore: dto.offset + items.length < total,
    };
  }

  async findById(id: number): Promise<MedicineResponseDto> {
    const medicine = await this.prisma.medicine.findUnique({
      where: { id },
      include: MEDICINE_INCLUDE,
    });
    if (!medicine) {
      throw new NotFoundException(`Medicine with id ${id} not found`);
    }
    return toMedicineResponse(medicine);
  }
}

function toMedicineResponse(medicine: MedicineWithRelations): MedicineResponseDto {
  return {
    id: medicine.id,
    name: medicine.name,
    generic: { id: medicine.generic.id, name: medicine.generic.name },
    manufacturer: {
      id: medicine.manufacturer.id,
      name: medicine.manufacturer.name,
      country: medicine.manufacturer.country,
    },
    category: medicine.category
      ? { id: medicine.category.id, name: medicine.category.name }
      : null,
    dosageForm: medicine.dosageForm,
    strength: medicine.strength,
    packSize: medicine.packSize,
    description: medicine.description,
    pricePkr: medicine.pricePkr?.toString() ?? null,
    isActive: medicine.isActive,
    source: medicine.source
      ? {
          id: medicine.source.id,
          code: medicine.source.code,
          name: medicine.source.name,
          homepageUrl: medicine.source.homepageUrl,
        }
      : undefined,
    sourceUrl: medicine.sourceUrl ?? undefined,
    sourceRecordId: medicine.sourceRecordId ?? undefined,
    verified: medicine.verified,
    verifiedAt: medicine.verifiedAt?.toISOString(),
    verifiedBy: medicine.verifiedBy ?? undefined,
    lastSyncedAt: medicine.lastSyncedAt?.toISOString(),
  };
}
