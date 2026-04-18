import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { SupplierService } from './supplier.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { AuthGuard } from 'src/auth/auth.guard';

@Controller('suppliers')
export class SupplierController {
  constructor(private readonly supplierService: SupplierService) { }

  @UseGuards(AuthGuard)
  @Post()
  async create(@Body() createSupplierDto: CreateSupplierDto) {
    const supplier = await this.supplierService.create(createSupplierDto)
    return {
      message: 'Supplier created successfully',
      data: supplier
    };
  }

  @Get()
  async findAll(@Query('page') page: string,
    @Query('limit') limit: string,
    @Query('search') search?: string) {
    const suppliers = await this.supplierService.findAll(
      Number(page) || 1,
      Number(limit) || 10,
      search
    )

    return {
      message: "Successfully get suppliers",
      ...suppliers
    };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.supplierService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateSupplierDto: UpdateSupplierDto) {
    return this.supplierService.update(+id, updateSupplierDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.supplierService.remove(+id);
  }
}
