import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { BrandSectorService } from './brand-sector.service';
import { CreateBrandSectorDto } from './dto/create-brand-sector.dto';
import { UpdateBrandSectorDto } from './dto/update-brand-sector.dto';
import { AuthGuard } from 'src/auth/auth.guard';

@Controller('masters/brand-sectors')
export class BrandSectorController {
  constructor(private readonly brandSectorService: BrandSectorService) { }

  @Post()
  create(@Body() createBrandSectorDto: CreateBrandSectorDto) {
    return this.brandSectorService.create(createBrandSectorDto);
  }

  @UseGuards(AuthGuard)
  @Get()
  async findAll(@Query('page') page: string,
    @Query('limit') limit: string,
    @Query('search') search?: string) {
    const brandSectors = await this.brandSectorService.findAll(
      Number(page) || 1,
      Number(limit) || 10,
      search
    )

    return {
      message: "Successfully get brand sectors",
      ...brandSectors
    };
  }


  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.brandSectorService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBrandSectorDto: UpdateBrandSectorDto) {
    return this.brandSectorService.update(+id, updateBrandSectorDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.brandSectorService.remove(+id);
  }
}
