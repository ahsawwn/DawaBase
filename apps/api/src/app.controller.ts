import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('meta')
@Controller()
export class AppController {
  @Get()
  getRoot() {
    return {
      name: 'DawaBase API',
      version: '0.0.1',
      docs: '/docs',
      health: '/v1/health',
    };
  }
}
