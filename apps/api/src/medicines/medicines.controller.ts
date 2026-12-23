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
  ApiProduces,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { HttpCacheInterceptor } from '../common/interceptors/http-cache.interceptor';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { MedicinesService } from './medicines.service';
import { ListMedicinesDto, MEDICINE_SORT_FIELDS } from './dto/list-medicines.dto';

@ApiTags('medicines')
@ApiProduces('application/json')
@Controller('medicines')
export class MedicinesController {
  constructor(private readonly svc: MedicinesService) {}

  @Get()
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'List medicines' })
  @ApiQuery({ name: 'q', required: false, description: 'Free-text search across name, generic and manufacturer' })
  @ApiQuery({ name: 'genericId', required: false, type: Number, description: 'Filter by generic id' })
  @ApiQuery({ name: 'manufacturerId', required: false, type: Number, description: 'Filter by manufacturer id' })
  @ApiQuery({ name: 'categoryId', required: false, type: Number, description: 'Filter by category id' })
  @ApiQuery({ name: 'dosageForm', required: false, description: 'Filter by dosage form' })
  @ApiQuery({ name: 'verified', required: false, type: Boolean, description: 'Filter by verification state' })
  @ApiQuery({ name: 'sourceId', required: false, type: Number, description: 'Filter by DataSource id' })
  @ApiQuery({ name: 'source', required: false, description: 'Filter by DataSource code' })
  @ApiQuery({
    name: 'stale',
    required: false,
    type: Boolean,
    description: 'stale=true: only medicines never synced, or not synced for SYNC_STALE_DAYS (default 30)',
  })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Page size (1-100, default 20)' })
  @ApiQuery({ name: 'offset', required: false, type: Number, description: 'Page offset (default 0)' })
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
  @ApiOkResponse({
    description: 'Paginated list of medicines',
    schema: {
      example: {
        items: [
          {
            id: 1,
            name: 'Panadol',
            generic: { id: 1, name: 'Paracetamol' },
            manufacturer: { id: 1, name: 'GSK Pakistan', country: 'Pakistan' },
            category: { id: 1, name: 'Analgesic' },
            dosageForm: 'TABLET',
            strength: '500 mg',
            packSize: '10 tablets',
            description: null,
            pricePkr: '45',
            isActive: true,
          },
        ],
        total: 29,
        limit: 20,
        offset: 0,
        hasMore: true,
      },
    },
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
