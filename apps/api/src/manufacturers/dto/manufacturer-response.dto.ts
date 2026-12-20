import { ApiProperty } from '@nestjs/swagger';
import { MedicineSummaryDto } from '../../medicines/dto/medicine-summary.dto';

export class ManufacturerResponseDto {
  @ApiProperty({ example: 4 })
  id!: number;

  @ApiProperty({ example: 'Sanofi Pakistan' })
  name!: string;

  @ApiProperty({ example: 'Pakistan', nullable: true, required: false })
  country?: string | null;

  @ApiProperty({ nullable: true, required: false })
  website?: string | null;
}

export class ManufacturerDetailResponseDto extends ManufacturerResponseDto {
  @ApiProperty({ type: [MedicineSummaryDto] })
  medicines!: MedicineSummaryDto[];
}

export class ManufacturerListResponseDto {
  @ApiProperty({ type: [ManufacturerResponseDto] })
  items!: ManufacturerResponseDto[];

  @ApiProperty({ example: 42 })
  total!: number;
}
