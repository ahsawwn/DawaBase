import { ApiProperty } from '@nestjs/swagger';
import { ImportBatchStatus } from '@prisma/client';

export class ImportResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ type: String, nullable: true })
  label!: string | null;

  @ApiProperty({ example: 'demo.csv', description: 'File name without its directory' })
  filename!: string;

  @ApiProperty({ enum: ImportBatchStatus, example: ImportBatchStatus.SUCCEEDED })
  status!: ImportBatchStatus;

  @ApiProperty()
  startedAt!: Date;

  @ApiProperty({ type: Date, nullable: true })
  completedAt!: Date | null;

  @ApiProperty({ example: 5 })
  recordsRead!: number;

  @ApiProperty({ example: 5 })
  recordsCreated!: number;

  @ApiProperty({ example: 0 })
  recordsUpdated!: number;

  @ApiProperty({ example: 0 })
  recordsSkipped!: number;

  @ApiProperty({ example: 0, description: 'Rows skipped because the stored record is verified' })
  recordsVerified!: number;

  @ApiProperty({ example: 0, description: 'Rows that failed; warnings are not counted' })
  errorCount!: number;
}

export class ImportLogEntryDto {
  @ApiProperty({ example: 3, description: 'Line number in the file' })
  row!: number;

  @ApiProperty({ required: false })
  name?: string;

  @ApiProperty({ required: false, description: 'Set when the row failed' })
  error?: string;

  @ApiProperty({ required: false, description: 'Set when the row was handled but needs a look' })
  warning?: string;
}

export class ImportDetailResponseDto extends ImportResponseDto {
  @ApiProperty({ type: [ImportLogEntryDto] })
  errorLog!: ImportLogEntryDto[];
}

export class ImportListResponseDto {
  @ApiProperty({ type: [ImportResponseDto] })
  items!: ImportResponseDto[];

  @ApiProperty({ example: 1 })
  total!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 0 })
  offset!: number;

  @ApiProperty({ example: false })
  hasMore!: boolean;
}
