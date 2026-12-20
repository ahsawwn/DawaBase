import { DosageForm } from '@prisma/client';

export class MedicineResponseDto {
  id!: number;
  name!: string;
  generic!: { id: number; name: string };
  manufacturer!: { id: number; name: string; country?: string | null };
  category?: { id: number; name: string } | null;
  dosageForm!: DosageForm;
  strength!: string;
  packSize?: string | null;
  description?: string | null;
  pricePkr?: string | null;
  isActive!: boolean;
}
