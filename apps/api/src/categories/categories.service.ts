import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginatedResponse } from '../common/dto/paginated.dto';
import {
  CategoryDetailResponseDto,
  CategoryResponseDto,
} from './dto/category-response.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<PaginatedResponse<CategoryResponseDto>> {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.category.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.category.count(),
    ]);
    return { items, total, limit: total, offset: 0, hasMore: false };
  }

  async findById(id: number): Promise<CategoryDetailResponseDto> {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        medicines: {
          select: { id: true, name: true, strength: true, dosageForm: true, verified: true },
          orderBy: [{ name: 'asc' }, { id: 'asc' }],
        },
      },
    });
    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }
    return category;
  }
}
