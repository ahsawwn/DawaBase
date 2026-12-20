import { MedicineSummaryDto } from '../../medicines/dto/medicine-summary.dto';

export class CategoryResponseDto {
  id!: number;
  name!: string;
  description?: string | null;
}

export class CategoryDetailResponseDto extends CategoryResponseDto {
  medicines!: MedicineSummaryDto[];
}
