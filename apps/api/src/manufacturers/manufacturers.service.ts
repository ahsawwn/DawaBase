import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginatedResponse } from '../common/dto/paginated.dto';
import {
  ManufacturerDetailResponseDto,
  ManufacturerResponseDto,
} from './dto/manufacturer-response.dto';

@Injectable()
export class ManufacturersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<PaginatedResponse<ManufacturerResponseDto>> {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.manufacturer.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.manufacturer.count(),
    ]);
    return { items, total, limit: total, offset: 0, hasMore: false };
  }

  async findById(id: number): Promise<ManufacturerDetailResponseDto> {
    const manufacturer = await this.prisma.manufacturer.findUnique({
      where: { id },
      include: {
        medicines: {
          select: { id: true, name: true, strength: true, dosageForm: true, verified: true },
          orderBy: [{ name: 'asc' }, { id: 'asc' }],
        },
      },
    });
    if (!manufacturer) {
      throw new NotFoundException(`Manufacturer with id ${id} not found`);
    }
    return manufacturer;
  }
}
