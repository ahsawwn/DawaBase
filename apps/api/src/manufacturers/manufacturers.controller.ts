import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';
import { ManufacturersService } from './manufacturers.service';
import {
  ManufacturerDetailResponseDto,
  ManufacturerListResponseDto,
} from './dto/manufacturer-response.dto';

@ApiTags('manufacturers')
@ApiProduces('application/json')
@Controller('manufacturers')
export class ManufacturersController {
  constructor(private readonly svc: ManufacturersService) {}

  @Get()
  @ApiOperation({ summary: 'List manufacturers' })
  @ApiOkResponse({ type: ManufacturerListResponseDto })
  list() {
    return this.svc.list();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a manufacturer by id' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: ManufacturerDetailResponseDto })
  @ApiNotFoundResponse({ description: 'Manufacturer with the given id does not exist' })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findById(id);
  }
}
