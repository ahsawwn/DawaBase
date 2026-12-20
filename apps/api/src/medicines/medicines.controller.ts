import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { MedicinesService } from './medicines.service';
import { ListMedicinesDto, MEDICINE_SORT_FIELDS } from './dto/list-medicines.dto';

@ApiTags('medicines')
@Controller('medicines')
export class MedicinesController {
  constructor(private readonly svc: MedicinesService) {}

  @Get()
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
  list(@Query() dto: ListMedicinesDto) {
    return this.svc.list(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a medicine by id' })
  @ApiParam({ name: 'id', type: Number })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findById(id);
  }
}
