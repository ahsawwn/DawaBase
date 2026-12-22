import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PRESCRIPTION_DISCLAIMER } from '../../prescriptions/prescription.constants';

export class CreateCommentDto {
  @ApiProperty({ example: 'I think the second line says "after meals".', minLength: 1, maxLength: 2000 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  text!: string;
}

export class ListCommentsDto {
  @ApiProperty({ required: false, default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @ApiProperty({ required: false, default: 0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset: number = 0;
}

export class CommentDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'I think the second line says "after meals".' })
  text!: string;

  @ApiProperty({ description: 'Whether the X-Device-Id of this request wrote it' })
  isMine!: boolean;

  @ApiProperty()
  createdAt!: Date;
}

export class CommentListResponseDto {
  @ApiProperty({ type: [CommentDto] })
  items!: CommentDto[];

  @ApiProperty({ example: 3 })
  total!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 0 })
  offset!: number;

  @ApiProperty({ example: false })
  hasMore!: boolean;

  @ApiProperty({ example: PRESCRIPTION_DISCLAIMER })
  disclaimer!: string;
}
