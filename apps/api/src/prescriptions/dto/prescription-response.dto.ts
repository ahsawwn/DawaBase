import { ApiProperty } from '@nestjs/swagger';
import { PrescriptionStatus, TranscriptionConfidence } from '@prisma/client';
import { MedicineSummaryDto } from '../../medicines/dto/medicine-summary.dto';
import { PRESCRIPTION_DISCLAIMER } from '../prescription.constants';

export class TranscriptionSummaryDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Tab Panadol 500mg 1+0+1 x 5 days' })
  text!: string;

  @ApiProperty({ enum: TranscriptionConfidence, example: TranscriptionConfidence.MEDIUM })
  confidence!: TranscriptionConfidence;

  @ApiProperty({ example: 3, description: 'Sum of all +1 and -1 votes' })
  voteCount!: number;

  @ApiProperty({
    nullable: true,
    example: 'a1b2c3d4',
    description: 'First 8 characters of the verifying device id, or null',
  })
  verifiedBy!: string | null;

  @ApiProperty({ nullable: true, example: '2026-12-22T10:00:00.000Z' })
  verifiedAt!: Date | null;

  @ApiProperty({ type: [MedicineSummaryDto] })
  medicines!: MedicineSummaryDto[];

  @ApiProperty({ description: 'Whether the X-Device-Id of this request wrote it' })
  isMine!: boolean;

  @ApiProperty()
  createdAt!: Date;
}

/** One row of the feed. No image bytes: fetch GET /prescriptions/:id/image. */
export class PrescriptionSummaryDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ enum: PrescriptionStatus, example: PrescriptionStatus.PENDING })
  status!: PrescriptionStatus;

  @ApiProperty({ nullable: true, example: 'Karachi' })
  city!: string | null;

  @ApiProperty({ nullable: true, example: 'Second line is hard to read' })
  notes!: string | null;

  @ApiProperty({ nullable: true, example: 1200 })
  imageWidth!: number | null;

  @ApiProperty({ nullable: true, example: 1600 })
  imageHeight!: number | null;

  @ApiProperty({ example: 2 })
  transcriptionCount!: number;

  @ApiProperty({ example: false })
  hasVerifiedReading!: boolean;

  @ApiProperty()
  createdAt!: Date;
}

export class PrescriptionListResponseDto {
  @ApiProperty({ type: [PrescriptionSummaryDto] })
  items!: PrescriptionSummaryDto[];

  @ApiProperty({ example: 42 })
  total!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 0 })
  offset!: number;

  @ApiProperty({ example: true })
  hasMore!: boolean;

  @ApiProperty({ example: PRESCRIPTION_DISCLAIMER })
  disclaimer!: string;
}

export class PrescriptionDetailDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ enum: PrescriptionStatus, example: PrescriptionStatus.PENDING })
  status!: PrescriptionStatus;

  @ApiProperty({ nullable: true, example: 'Karachi' })
  city!: string | null;

  @ApiProperty({ nullable: true })
  notes!: string | null;

  @ApiProperty({ example: PRESCRIPTION_DISCLAIMER })
  disclaimer!: string;

  @ApiProperty({ nullable: true, example: 1200 })
  imageWidth!: number | null;

  @ApiProperty({ nullable: true, example: 1600 })
  imageHeight!: number | null;

  @ApiProperty({ nullable: true, example: 184320 })
  imageSizeBytes!: number | null;

  @ApiProperty({ type: TranscriptionSummaryDto, nullable: true })
  verifiedTranscription!: TranscriptionSummaryDto | null;

  @ApiProperty({
    type: [TranscriptionSummaryDto],
    description: 'Top 5 readings by votes; GET /prescriptions/:id/transcriptions has all of them',
  })
  transcriptions!: TranscriptionSummaryDto[];

  @ApiProperty({ example: 7, description: 'All readings, not just the 5 included' })
  transcriptionCount!: number;

  @ApiProperty({ example: 3 })
  commentsCount!: number;

  @ApiProperty({ description: 'Whether the X-Device-Id of this request uploaded it' })
  isMine!: boolean;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class CreatedPrescriptionDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ enum: PrescriptionStatus, example: PrescriptionStatus.PENDING })
  status!: PrescriptionStatus;

  @ApiProperty({ example: PRESCRIPTION_DISCLAIMER })
  disclaimer!: string;

  @ApiProperty()
  createdAt!: Date;
}
