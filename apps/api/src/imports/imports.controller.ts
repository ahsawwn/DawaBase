import { Controller, Get, Param, ParseIntPipe, Query, UseInterceptors } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import { HttpCacheInterceptor } from '../common/interceptors/http-cache.interceptor';
import { ImportDetailResponseDto, ImportListResponseDto } from './dto/import-response.dto';
import { ListImportsDto } from './dto/list-imports.dto';
import { ImportsService } from './imports.service';

@ApiTags('imports')
@Controller('imports')
export class ImportsController {
  constructor(private readonly svc: ImportsService) {}

  @Get()
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'List import batches, newest first' })
  @ApiOkResponse({ type: ImportListResponseDto })
  @ApiResponse({ status: 400, description: 'Validation error', type: ErrorResponseDto })
  list(@Query() dto: ListImportsDto) {
    return this.svc.list(dto);
  }

  @Get(':id')
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'Get an import batch with its error log' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: ImportDetailResponseDto })
  @ApiResponse({ status: 404, description: 'Import not found', type: ErrorResponseDto })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findById(id);
  }
}
