import { DosageForm } from '@prisma/client';

export class MedicineSummaryDto {
  id!: number;
  name!: string;
  strength!: string;
  dosageForm!: DosageForm;
}
