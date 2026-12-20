import { Type } from 'class-transformer';
import {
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
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  genericId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  manufacturerId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;

  @IsOptional()
  @IsEnum(DosageForm)
  dosageForm?: DosageForm;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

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
