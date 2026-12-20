import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { DosageForm } from '@prisma/client';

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
}
