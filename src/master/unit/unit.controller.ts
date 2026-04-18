import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { UnitService } from './unit.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { AuthGuard } from 'src/auth/auth.guard';

@Controller('masters/units')
export class UnitController {
  constructor(private readonly unitService: UnitService) { }

  @Post()
  create(@Body() createUnitDto: CreateUnitDto) {
    return this.unitService.create(createUnitDto);
  }

  @UseGuards(AuthGuard)
  @Get()
  async findAll(@Query('page') page: string,
    @Query('limit') limit: string,
    @Query('search') search?: string) {
    const units = await this.unitService.findAll(
      Number(page) || 1,
      Number(limit) || 10,
      search
    )

    return {
      message: "Successfully get units",
      ...units
    };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.unitService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUnitDto: UpdateUnitDto) {
    return this.unitService.update(+id, updateUnitDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.unitService.remove(+id);
  }
}
