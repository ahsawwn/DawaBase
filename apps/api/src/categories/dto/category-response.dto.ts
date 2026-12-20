import { ApiProperty } from '@nestjs/swagger';
import { MedicineSummaryDto } from '../../medicines/dto/medicine-summary.dto';

export class CategoryResponseDto {
  @ApiProperty({ example: 4 })
  id!: number;

  @ApiProperty({ example: 'Antidiabetic' })
  name!: string;

  @ApiProperty({ nullable: true, required: false })
  description?: string | null;
}

export class CategoryDetailResponseDto extends CategoryResponseDto {
  @ApiProperty({ type: [MedicineSummaryDto] })
  medicines!: MedicineSummaryDto[];
}

export class CategoryListResponseDto {
  @ApiProperty({ type: [CategoryResponseDto] })
  items!: CategoryResponseDto[];

  @ApiProperty({ example: 42 })
  total!: number;
}
