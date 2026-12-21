import { Injectable, NotFoundException } from '@nestjs/common';
import { ImportBatch, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaginatedResponse } from '../common/dto/paginated.dto';
import {
  ImportDetailResponseDto,
  ImportLogEntryDto,
  ImportResponseDto,
} from './dto/import-response.dto';
import { ListImportsDto } from './dto/list-imports.dto';

@Injectable()
export class ImportsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(dto: ListImportsDto): Promise<PaginatedResponse<ImportResponseDto>> {
    const { status, limit, offset } = dto;
    const where: Prisma.ImportBatchWhereInput = { status };
    const [batches, total] = await this.prisma.$transaction([
      this.prisma.importBatch.findMany({
        where,
        orderBy: [{ startedAt: 'desc' }, { id: 'desc' }],
        take: limit,
        skip: offset,
      }),
      this.prisma.importBatch.count({ where }),
    ]);
    return {
      items: batches.map(toResponse),
      total,
      limit,
      offset,
      hasMore: offset + batches.length < total,
    };
  }

  async findById(id: number): Promise<ImportDetailResponseDto> {
    const batch = await this.prisma.importBatch.findUnique({ where: { id } });
    if (!batch) {
      throw new NotFoundException(`Import with id ${id} not found`);
    }
    return { ...toResponse(batch), errorLog: logOf(batch) };
  }
}

function logOf(batch: ImportBatch): ImportLogEntryDto[] {
  return (batch.errorLog as unknown as ImportLogEntryDto[] | null) ?? [];
}

function toResponse(batch: ImportBatch): ImportResponseDto {
  return {
    id: batch.id,
    label: batch.label,
    // The stored value can be a full path on the importer's machine.
    filename: batch.filename.split(/[\\/]/).pop()!,
    status: batch.status,
    startedAt: batch.startedAt,
    completedAt: batch.completedAt,
    recordsRead: batch.recordsRead,
    recordsCreated: batch.recordsCreated,
    recordsUpdated: batch.recordsUpdated,
    recordsSkipped: batch.recordsSkipped,
    recordsVerified: batch.recordsVerified,
    errorCount: logOf(batch).filter((entry) => entry.error !== undefined).length,
  };
}
