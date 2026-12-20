import { Module } from '@nestjs/common';
import { GenericsController } from './generics.controller';
import { GenericsService } from './generics.service';

@Module({
  controllers: [GenericsController],
  providers: [GenericsService],
})
export class GenericsModule {}
