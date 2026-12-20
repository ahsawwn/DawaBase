import { ApiProperty } from '@nestjs/swagger';
import { DosageForm } from '@prisma/client';

export class MedicineSummaryDto {
  @ApiProperty({ example: 29 })
  id!: number;

  @ApiProperty({ example: 'Amaryl' })
  name!: string;

  @ApiProperty({ example: '2 mg' })
  strength!: string;

  @ApiProperty({ enum: DosageForm, example: DosageForm.TABLET })
  dosageForm!: DosageForm;
}
