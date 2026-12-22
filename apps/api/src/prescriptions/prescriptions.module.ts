import { Module } from '@nestjs/common';
import { PrescriptionsController } from './prescriptions.controller';
import { PrescriptionsService } from './prescriptions.service';
import { ModerationService } from './moderation.service';

@Module({
  controllers: [PrescriptionsController],
  providers: [PrescriptionsService, ModerationService],
  exports: [PrescriptionsService],
})
export class PrescriptionsModule {}
