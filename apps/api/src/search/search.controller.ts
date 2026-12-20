import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { SearchDto } from './dto/search.dto';

@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private readonly svc: SearchService) {}

  @Get()
  @ApiOperation({ summary: 'Search across medicines, generics, manufacturers' })
  search(@Query() dto: SearchDto) {
    return this.svc.search(dto.q, dto.limit ?? 20);
  }
}
