import { ApiProperty } from '@nestjs/swagger';

class ErrorBodyDto {
  @ApiProperty({ example: 'BAD_REQUEST' })
  code!: string;

  @ApiProperty({ example: 'Validation failed' })
  message!: string;

  @ApiProperty({ required: false, example: ['sort must be one of the following values: name, pricePkr, createdAt, updatedAt'] })
  details?: unknown;

  @ApiProperty({ example: 400 })
  status!: number;
}

export class ErrorResponseDto {
  @ApiProperty({ type: ErrorBodyDto })
  error!: ErrorBodyDto;

  @ApiProperty({ example: 'c75da348-b6d5-42f3-af03-a9ab9cdfe5e0', nullable: true })
  requestId!: string | null;
}
