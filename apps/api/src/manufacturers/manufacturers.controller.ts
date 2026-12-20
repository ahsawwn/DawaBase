import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { ManufacturersService } from './manufacturers.service';

@ApiTags('manufacturers')
@Controller('manufacturers')
export class ManufacturersController {
  constructor(private readonly svc: ManufacturersService) {}

  @Get()
  @ApiOperation({ summary: 'List manufacturers' })
  list() {
    return this.svc.list();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a manufacturer by id' })
  @ApiParam({ name: 'id', type: Number })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findById(id);
  }
}
