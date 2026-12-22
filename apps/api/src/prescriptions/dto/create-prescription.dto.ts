import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';

/** Blank multipart fields arrive as "", which should mean "not given". */
const trimToUndefined = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() || undefined : value;

/** The text fields of the multipart upload; the file itself is `image`. */
export class CreatePrescriptionDto {
  @ApiProperty({ required: false, example: 'Karachi', maxLength: 100 })
  @IsOptional()
  @Transform(trimToUndefined)
  @IsString()
  @MaxLength(100)
  city?: string;

  @ApiProperty({
    required: false,
    example: 'Second line is hard to read',
    maxLength: 1000,
  })
  @IsOptional()
  @Transform(trimToUndefined)
  @IsString()
  @MaxLength(1000)
  notes?: string;
}
