import { Module } from '@nestjs/common';
import { BrandSectorService } from './brand-sector.service';
import { BrandSectorController } from './brand-sector.controller';

@Module({
  controllers: [BrandSectorController],
  providers: [BrandSectorService],
})
export class BrandSectorModule {}
