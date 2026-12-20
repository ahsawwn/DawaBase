import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseInterceptors,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { HttpCacheInterceptor } from '../common/interceptors/http-cache.interceptor';
import { GenericsService } from './generics.service';

@ApiTags('generics')
@Controller('generics')
export class GenericsController {
  constructor(private readonly svc: GenericsService) {}

  @Get()
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'List generics' })
  list() {
    return this.svc.list();
  }

  @Get(':id')
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'Get a generic by id' })
  @ApiParam({ name: 'id', type: Number })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findById(id);
  }
}
