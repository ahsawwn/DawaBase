import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { PrescriptionStatus } from '@prisma/client';
import { PrescriptionSummaryDto } from './prescription-response.dto';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class ReportPrescriptionDto {
  @ApiProperty({
    example: 'The patient name is visible at the top',
    minLength: 5,
    maxLength: 500,
  })
  @Transform(trim)
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  reason!: string;
}

export const MODERATION_ACTIONS = ['approve', 'reject', 'archive'] as const;
export type ModerationAction = (typeof MODERATION_ACTIONS)[number];

export class ModeratePrescriptionDto {
  @ApiProperty({
    enum: MODERATION_ACTIONS,
    description:
      'approve: keep it visible (VERIFIED if it has a verified reading, else PENDING); ' +
      'reject: REJECTED, hidden; archive: ARCHIVED, hidden',
  })
  @IsIn(MODERATION_ACTIONS)
  action!: ModerationAction;

  @ApiProperty({
    required: false,
    maxLength: 500,
    description: 'Written to the server log with the action; not stored in the database',
  })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class OkDto {
  @ApiProperty({ example: true })
  ok!: true;
}

export class DeletedDto extends OkDto {
  @ApiProperty({ example: 5 })
  deletedId!: number;
}

export class ModerationResultDto extends OkDto {
  @ApiProperty({ example: 5 })
  id!: number;

  @ApiProperty({ enum: PrescriptionStatus, example: PrescriptionStatus.PENDING })
  previousStatus!: PrescriptionStatus;

  @ApiProperty({ enum: PrescriptionStatus, example: PrescriptionStatus.REJECTED })
  status!: PrescriptionStatus;
}

export class ReportItemDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'The patient name is visible at the top' })
  reason!: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty({ type: PrescriptionSummaryDto })
  prescription!: PrescriptionSummaryDto;
}

export class ReportListResponseDto {
  @ApiProperty({ type: [ReportItemDto] })
  items!: ReportItemDto[];

  @ApiProperty({ example: 1, description: 'All reports, not just the newest 50' })
  total!: number;

  @ApiProperty({ example: 50 })
  limit!: number;
}
