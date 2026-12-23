import { ApiProperty } from '@nestjs/swagger';
import { MedicineSummaryDto } from '../../medicines/dto/medicine-summary.dto';

export class SourceResponseDto {
  @ApiProperty({ example: 6 })
  id!: number;

  @ApiProperty({ example: 'manufacturer-getz' })
  code!: string;

  @ApiProperty({ example: 'Getz Pharma' })
  name!: string;

  @ApiProperty({ type: String, nullable: true, required: false })
  description?: string | null;

  @ApiProperty({ type: String, nullable: true, required: false })
  homepageUrl?: string | null;

  @ApiProperty({ type: String, nullable: true, required: false, example: 'manufacturer-published' })
  licenseType?: string | null;

  @ApiProperty()
  isTrusted!: boolean;

  @ApiProperty({ example: 20 })
  medicineCount!: number;

  @ApiProperty({ description: 'True when the source has an automated adapter (data:refresh). Others are imported by hand.' })
  automated!: boolean;

  @ApiProperty({
    type: Date,
    nullable: true,
    description:
      'When the last successful import batch for this source finished, by refresh or by hand. ' +
      'A recent value does not mean prices are fresh: GSK, Getz and Highnoon publish no prices, ' +
      'so their refreshes only confirm the catalogue.',
  })
  lastFetchedAt!: Date | null;

  @ApiProperty({ type: String, nullable: true, description: 'First error of the latest failed batch' })
  lastError!: string | null;

  @ApiProperty({ type: Date, nullable: true, description: 'When the latest failed batch finished' })
  lastErrorAt!: Date | null;

  @ApiProperty({
    enum: ['OK', 'WARN', 'FAIL', 'UNKNOWN'],
    description:
      'From the latest batch: OK = succeeded within SOURCE_HEALTH_WARN_DAYS (default 8); WARN = older, or partly ' +
      'failed; FAIL = failed; UNKNOWN = no batch yet',
  })
  healthStatus!: 'OK' | 'WARN' | 'FAIL' | 'UNKNOWN';

  @ApiProperty({
    example: 0,
    description: 'Medicines from this source never synced, or not synced for SYNC_STALE_DAYS (default 30)',
  })
  staleMedicineCount!: number;
}

export class SourceDetailResponseDto extends SourceResponseDto {
  @ApiProperty({ type: [MedicineSummaryDto] })
  medicines!: MedicineSummaryDto[];
}
