import { MedicineSummaryDto } from '../../medicines/dto/medicine-summary.dto';

export class ManufacturerResponseDto {
  id!: number;
  name!: string;
  country?: string | null;
  website?: string | null;
}

export class ManufacturerDetailResponseDto extends ManufacturerResponseDto {
  medicines!: MedicineSummaryDto[];
}
