import { MedicineSummaryDto } from '../../medicines/dto/medicine-summary.dto';

export class SourceResponseDto {
  id!: number;
  code!: string;
  name!: string;
  description?: string | null;
  homepageUrl?: string | null;
  licenseType?: string | null;
  isTrusted!: boolean;
  medicineCount!: number;
}

export class SourceMedicineSummaryDto extends MedicineSummaryDto {
  verified!: boolean;
}

export class SourceDetailResponseDto extends SourceResponseDto {
  medicines!: SourceMedicineSummaryDto[];
}
