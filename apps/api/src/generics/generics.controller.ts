import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';
import { HttpCacheInterceptor } from '../common/interceptors/http-cache.interceptor';
import { GenericsService } from './generics.service';
import { GenericDetailResponseDto, GenericListResponseDto } from './dto/generic-response.dto';

@ApiTags('generics')
@ApiProduces('application/json')
@Controller('generics')
export class GenericsController {
  constructor(private readonly svc: GenericsService) {}

  @Get()
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'List generics' })
  @ApiOkResponse({ type: GenericListResponseDto })
  list() {
    return this.svc.list();
  }

  @Get(':id')
  @UseInterceptors(HttpCacheInterceptor)
  @ApiOperation({ summary: 'Get a generic by id' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: GenericDetailResponseDto })
  @ApiNotFoundResponse({ description: 'Generic with the given id does not exist' })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findById(id);
  }
}
