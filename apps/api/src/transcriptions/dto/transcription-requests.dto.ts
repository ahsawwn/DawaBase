import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { TranscriptionConfidence } from '@prisma/client';

export const MAX_LINKED_MEDICINES = 20;

export class CreateTranscriptionDto {
  @ApiProperty({
    example: 'Tab Panadol 500mg 1+0+1 x 5 days',
    minLength: 1,
    maxLength: 5000,
    description: 'What the prescription says, as best you can read it',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  text!: string;

  @ApiProperty({
    required: false,
    enum: TranscriptionConfidence,
    default: TranscriptionConfidence.MEDIUM,
  })
  @IsOptional()
  @IsEnum(TranscriptionConfidence)
  confidence: TranscriptionConfidence = TranscriptionConfidence.MEDIUM;

  @ApiProperty({
    required: false,
    type: [Number],
    example: [12, 40],
    description: `Ids of DawaBase medicines the prescription names (at most ${MAX_LINKED_MEDICINES})`,
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_LINKED_MEDICINES)
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  medicineIds?: number[];
}

export const TRANSCRIPTION_SORTS = ['top', 'new'] as const;
export type TranscriptionSort = (typeof TRANSCRIPTION_SORTS)[number];

export class ListTranscriptionsDto {
  @ApiProperty({
    required: false,
    enum: TRANSCRIPTION_SORTS,
    default: 'top',
    description: 'top: most votes first; new: newest first',
  })
  @IsOptional()
  @IsIn(TRANSCRIPTION_SORTS)
  sort: TranscriptionSort = 'top';

  @ApiProperty({ required: false, default: 50, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 50;

  @ApiProperty({ required: false, default: 0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset: number = 0;
}

export class VoteDto {
  @ApiProperty({ enum: [1, -1], example: 1, description: '1 for up, -1 for down' })
  @IsIn([1, -1])
  vote!: 1 | -1;
}
