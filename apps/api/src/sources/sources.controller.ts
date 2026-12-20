import { Controller, Get, Param, UseInterceptors } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { HttpCacheInterceptor } from '../common/interceptors/http-cache.interceptor';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { ApiResponse } from '@nestjs/swagger';
import { SourcesService } from './sources.service';

@ApiTags('sources')
@Controller('sources')
export class SourcesController {
  constructor(private readonly svc: SourcesService) {}

  @Get()
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'List data sources' })
  list() {
    return this.svc.list();
  }

  @Get(':code')
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'Get a data source by code' })
  @ApiParam({ name: 'code', type: String })
  @ApiResponse({ status: 404, description: 'Source not found', type: ErrorResponseDto })
  get(@Param('code') code: string) {
    return this.svc.findByCode(code);
  }
}
