import { PartialType } from '@nestjs/mapped-types';
import { CreateBrandSectorDto } from './create-brand-sector.dto';

export class UpdateBrandSectorDto extends PartialType(CreateBrandSectorDto) {}
