import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';
import { MedicinesService } from './medicines.service';
import { ListMedicinesDto } from './dto/list-medicines.dto';
import { MedicineListResponseDto, MedicineResponseDto } from './dto/medicine-response.dto';

@ApiTags('medicines')
@ApiProduces('application/json')
@Controller('medicines')
export class MedicinesController {
  constructor(private readonly svc: MedicinesService) {}

  @Get()
  @ApiOperation({ summary: 'List medicines' })
  @ApiOkResponse({ description: 'Paginated list of medicines', type: MedicineListResponseDto })
  list(@Query() dto: ListMedicinesDto) {
    return this.svc.list(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a medicine by id' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: MedicineResponseDto })
  @ApiNotFoundResponse({ description: 'Medicine with the given id does not exist' })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findById(id);
  }
}
