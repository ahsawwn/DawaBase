import { ApiProperty } from '@nestjs/swagger';
import {
  PrescriptionSummaryDto,
  TranscriptionSummaryDto,
} from '../../prescriptions/dto/prescription-response.dto';
import { PRESCRIPTION_DISCLAIMER } from '../../prescriptions/prescription.constants';

export class TranscriptionListItemDto extends TranscriptionSummaryDto {
  @ApiProperty({ description: 'Whether the X-Device-Id of this request has voted on it' })
  hasMyVote!: boolean;

  @ApiProperty({ enum: [1, -1], nullable: true, description: "This device's vote, or null" })
  myVote!: 1 | -1 | null;
}

export class TranscriptionListResponseDto {
  @ApiProperty({ type: [TranscriptionListItemDto] })
  items!: TranscriptionListItemDto[];

  @ApiProperty({ example: 2 })
  total!: number;

  @ApiProperty({ example: 50 })
  limit!: number;

  @ApiProperty({ example: 0 })
  offset!: number;

  @ApiProperty({ example: false })
  hasMore!: boolean;

  @ApiProperty({ example: PRESCRIPTION_DISCLAIMER })
  disclaimer!: string;
}

export class VoteResultDto {
  @ApiProperty({ example: 4 })
  transcriptionId!: number;

  @ApiProperty({ example: 3, description: 'Sum of all votes after this one' })
  voteCount!: number;

  @ApiProperty({ enum: [1, -1], example: 1 })
  myVote!: 1 | -1;
}

export class VerifyResultDto {
  @ApiProperty({ type: PrescriptionSummaryDto })
  prescription!: PrescriptionSummaryDto;

  @ApiProperty({ type: TranscriptionSummaryDto })
  transcription!: TranscriptionSummaryDto;

  @ApiProperty({ example: PRESCRIPTION_DISCLAIMER })
  disclaimer!: string;
}
