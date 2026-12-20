import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  GenericDetailResponseDto,
  GenericResponseDto,
} from './dto/generic-response.dto';

@Injectable()
export class GenericsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<{ items: GenericResponseDto[]; total: number }> {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.generic.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.generic.count(),
    ]);
    return { items, total };
  }

  async findById(id: number): Promise<GenericDetailResponseDto> {
    const generic = await this.prisma.generic.findUnique({
      where: { id },
      include: {
        medicines: {
          select: { id: true, name: true, strength: true, dosageForm: true },
        },
      },
    });
    if (!generic) {
      throw new NotFoundException(`Generic with id ${id} not found`);
    }
    return generic;
  }
}
