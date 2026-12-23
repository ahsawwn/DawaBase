import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { DosageForm } from '@prisma/client';

export const MEDICINE_SORT_FIELDS = [
  'name',
  'pricePkr',
  'createdAt',
  'updatedAt',
] as const;
export type MedicineSortField = (typeof MEDICINE_SORT_FIELDS)[number];

export class ListMedicinesDto {
  @ApiProperty({
    required: false,
    description: 'Case-insensitive search on medicine name',
    example: 'Panadol',
  })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiProperty({ required: false, description: 'Filter by generic ID', example: 18 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  genericId?: number;

  @ApiProperty({ required: false, description: 'Filter by manufacturer ID', example: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  manufacturerId?: number;

  @ApiProperty({ required: false, description: 'Filter by category ID', example: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;

  @ApiProperty({
    required: false,
    enum: DosageForm,
    description: 'Filter by dosage form',
    example: DosageForm.TABLET,
  })
  @IsOptional()
  @IsEnum(DosageForm)
  dosageForm?: DosageForm;

  @IsOptional()
  @Transform(({ value }) =>
    value === undefined ? undefined : value === 'true' || value === true,
  )
  @IsBoolean()
  verified?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  sourceId?: number;

  /** Only `stale=true` filters; any other value is ignored. */
  @IsOptional()
  @Transform(({ value }) =>
    value === undefined ? undefined : value === 'true' || value === true,
  )
  @IsBoolean()
  stale?: boolean;

  @IsOptional()
  @IsString()
  source?: string;

  @ApiProperty({
    required: false,
    description: 'Max number of results to return',
    default: 20,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @ApiProperty({
    required: false,
    description: 'Number of results to skip, for pagination',
    default: 0,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset: number = 0;

  @IsOptional()
  @IsIn(MEDICINE_SORT_FIELDS)
  sort: MedicineSortField = 'name';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order: 'asc' | 'desc' = 'asc';
}
