import { ApiProperty } from '@nestjs/swagger';
import { DosageForm } from '@prisma/client';

export class MedicineGenericRefDto {
  @ApiProperty({ example: 18 })
  id!: number;

  @ApiProperty({ example: 'Glimepiride' })
  name!: string;
}

export class MedicineManufacturerRefDto {
  @ApiProperty({ example: 4 })
  id!: number;

  @ApiProperty({ example: 'Sanofi Pakistan' })
  name!: string;

  @ApiProperty({ example: 'Pakistan', nullable: true, required: false })
  country?: string | null;
}

export class MedicineCategoryRefDto {
  @ApiProperty({ example: 4 })
  id!: number;

  @ApiProperty({ example: 'Antidiabetic' })
  name!: string;
}

export class MedicineResponseDto {
  @ApiProperty({ example: 29 })
  id!: number;

  @ApiProperty({ example: 'Amaryl' })
  name!: string;

  @ApiProperty({ type: MedicineGenericRefDto })
  generic!: MedicineGenericRefDto;

  @ApiProperty({ type: MedicineManufacturerRefDto })
  manufacturer!: MedicineManufacturerRefDto;

  @ApiProperty({ type: MedicineCategoryRefDto, nullable: true, required: false })
  category?: MedicineCategoryRefDto | null;

  @ApiProperty({ enum: DosageForm, example: DosageForm.TABLET })
  dosageForm!: DosageForm;

  @ApiProperty({ example: '2 mg' })
  strength!: string;

  @ApiProperty({ example: '10 tablets', nullable: true, required: false })
  packSize?: string | null;

  @ApiProperty({ nullable: true, required: false })
  description?: string | null;

  @ApiProperty({ example: '190', nullable: true, required: false })
  pricePkr?: string | null;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: false })
  verified!: boolean;
}

export class MedicineListResponseDto {
  @ApiProperty({ type: [MedicineResponseDto] })
  items!: MedicineResponseDto[];

  @ApiProperty({ example: 29 })
  total!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 0 })
  offset!: number;
}
