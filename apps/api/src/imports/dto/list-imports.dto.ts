import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { ImportBatchStatus } from '@prisma/client';

export class ListImportsDto {
  @ApiProperty({ required: false, enum: ImportBatchStatus, description: 'Filter by batch status' })
  @IsOptional()
  @IsEnum(ImportBatchStatus)
  status?: ImportBatchStatus;

  @ApiProperty({ required: false, default: 20, minimum: 1, maximum: 100, description: 'Page size' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @ApiProperty({ required: false, default: 0, minimum: 0, description: 'Page offset' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset: number = 0;
}
