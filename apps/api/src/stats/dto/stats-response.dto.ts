import { ApiProperty } from '@nestjs/swagger';
import { DosageForm, ImportBatchStatus } from '@prisma/client';

export class SourceCountDto {
  @ApiProperty({ type: String, example: 'manufacturer-gsk-pk', nullable: true, description: 'Null for medicines with no source' })
  sourceCode!: string | null;

  @ApiProperty({ type: String, example: 'GSK Pakistan', nullable: true })
  sourceName!: string | null;

  @ApiProperty({ example: 2 })
  count!: number;
}

export class CategoryCountDto {
  @ApiProperty({ type: String, example: 'Analgesic', nullable: true, description: 'Null for medicines with no category' })
  categoryName!: string | null;

  @ApiProperty({ example: 7 })
  count!: number;
}

export class DosageFormCountDto {
  @ApiProperty({ enum: DosageForm, example: DosageForm.TABLET })
  form!: DosageForm;

  @ApiProperty({ example: 21 })
  count!: number;
}

export class LastImportDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ type: String, nullable: true })
  label!: string | null;

  @ApiProperty({ enum: ImportBatchStatus, example: ImportBatchStatus.SUCCEEDED })
  status!: ImportBatchStatus;

  @ApiProperty({ type: Date, nullable: true })
  completedAt!: Date | null;

  @ApiProperty({ example: 10 })
  recordsCreated!: number;

  @ApiProperty({ example: 0 })
  recordsUpdated!: number;
}

export class StatsResponseDto {
  @ApiProperty({ example: 29 })
  medicines!: number;

  @ApiProperty({ example: 2 })
  verified!: number;

  @ApiProperty({ example: 27 })
  unverified!: number;

  @ApiProperty({ type: [SourceCountDto] })
  bySource!: SourceCountDto[];

  @ApiProperty({ type: [CategoryCountDto] })
  byCategory!: CategoryCountDto[];

  @ApiProperty({ type: [DosageFormCountDto] })
  byDosageForm!: DosageFormCountDto[];

  @ApiProperty({ type: LastImportDto, nullable: true })
  lastImport!: LastImportDto | null;

  @ApiProperty({
    example: 0,
    description: 'Medicines never synced, or not synced for SYNC_STALE_DAYS (default 30)',
  })
  staleCount!: number;

  @ApiProperty({
    type: Date,
    nullable: true,
    description:
      'When the latest successful import batch finished, from any source. Prices refresh only from ' +
      'price-bearing sources (DRAP, imported by hand), so this says nothing about price freshness.',
  })
  lastRefreshAt!: Date | null;
}
