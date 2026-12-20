import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseInterceptors,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { HttpCacheInterceptor } from '../common/interceptors/http-cache.interceptor';
import { ManufacturersService } from './manufacturers.service';

@ApiTags('manufacturers')
@Controller('manufacturers')
export class ManufacturersController {
  constructor(private readonly svc: ManufacturersService) {}

  @Get()
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'List manufacturers' })
  list() {
    return this.svc.list();
  }

  @Get(':id')
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'Get a manufacturer by id' })
  @ApiParam({ name: 'id', type: Number })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findById(id);
  }
}
