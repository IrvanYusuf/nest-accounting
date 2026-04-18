import { Module } from '@nestjs/common';
import { PurhcaseRequestService } from './purhcase-request.service';
import { PurhcaseRequestController } from './purhcase-request.controller';

@Module({
  controllers: [PurhcaseRequestController],
  providers: [PurhcaseRequestService],
})
export class PurhcaseRequestModule {}
