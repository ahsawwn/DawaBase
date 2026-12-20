import { ApiProperty } from '@nestjs/swagger';
import { MedicineSummaryDto } from '../../medicines/dto/medicine-summary.dto';

export class GenericResponseDto {
  @ApiProperty({ example: 18 })
  id!: number;

  @ApiProperty({ example: 'Glimepiride' })
  name!: string;

  @ApiProperty({ nullable: true, required: false })
  description?: string | null;
}

export class GenericDetailResponseDto extends GenericResponseDto {
  @ApiProperty({ type: [MedicineSummaryDto] })
  medicines!: MedicineSummaryDto[];
}

export class GenericListResponseDto {
  @ApiProperty({ type: [GenericResponseDto] })
  items!: GenericResponseDto[];

  @ApiProperty({ example: 42 })
  total!: number;
}
