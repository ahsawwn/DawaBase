import { MedicineSummaryDto } from '../../medicines/dto/medicine-summary.dto';

export class GenericResponseDto {
  id!: number;
  name!: string;
  description?: string | null;
}

export class GenericDetailResponseDto extends GenericResponseDto {
  medicines!: MedicineSummaryDto[];
}
