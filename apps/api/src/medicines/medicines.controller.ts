import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { HttpCacheInterceptor } from '../common/interceptors/http-cache.interceptor';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { MedicinesService } from './medicines.service';
import { ListMedicinesDto, MEDICINE_SORT_FIELDS } from './dto/list-medicines.dto';

@ApiTags('medicines')
@Controller('medicines')
export class MedicinesController {
  constructor(private readonly svc: MedicinesService) {}

  @Get()
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'List medicines' })
  @ApiOkResponse({ description: 'Paginated list of medicines' })
  @ApiQuery({
    name: 'sort',
    required: false,
    enum: MEDICINE_SORT_FIELDS,
    description: 'Field to sort by (default: name)',
  })
  @ApiQuery({
    name: 'order',
    required: false,
    enum: ['asc', 'desc'],
    description: 'Sort order (default: asc)',
  })
  @ApiResponse({ status: 400, description: 'Validation error', type: ErrorResponseDto })
  list(@Query() dto: ListMedicinesDto) {
    return this.svc.list(dto);
  }

  @Get(':id')
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'Get a medicine by id' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({ status: 404, description: 'Medicine not found', type: ErrorResponseDto })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findById(id);
  }
}
