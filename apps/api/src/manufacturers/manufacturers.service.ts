import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  ManufacturerDetailResponseDto,
  ManufacturerResponseDto,
} from './dto/manufacturer-response.dto';

@Injectable()
export class ManufacturersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<{ items: ManufacturerResponseDto[]; total: number }> {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.manufacturer.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.manufacturer.count(),
    ]);
    return { items, total };
  }

  async findById(id: number): Promise<ManufacturerDetailResponseDto> {
    const manufacturer = await this.prisma.manufacturer.findUnique({
      where: { id },
      include: {
        medicines: {
          select: { id: true, name: true, strength: true, dosageForm: true },
        },
      },
    });
    if (!manufacturer) {
      throw new NotFoundException(`Manufacturer with id ${id} not found`);
    }
    return manufacturer;
  }
}
