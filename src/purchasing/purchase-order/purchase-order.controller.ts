import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, Query, Put } from '@nestjs/common';
import { PurchaseOrderService } from './purchase-order.service';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { AuthRequest } from 'src/types/auth-request';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto';

@Controller('purchasings/purchase-order')
export class PurchaseOrderController {
  constructor(private readonly purchaseOrderService: PurchaseOrderService) { }

  @UseGuards(AuthGuard)
  @Post()
  create(
    @Body() createPurchaseOrderDto: CreatePurchaseOrderDto,
    @Req() req: AuthRequest) {
    return this.purchaseOrderService.createPurchaseOrder(
      createPurchaseOrderDto, req.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get()
  async findAll(
    @Query('page') page: string,
    @Query('limit') limit: string,
    @Query('search') search?: string) {
    const purchseOrders = await this.purchaseOrderService.findAll(
      Number(page) || 1,
      Number(limit) || 10,
      search
    )

    return {
      message: "Successfully get purchse orders",
      ...purchseOrders
    };
  }

  @UseGuards(AuthGuard)
  @Put(':purchaseOrderId')
  async update(
    @Param('purchaseOrderId') purchaseOrderId: string,
    @Body() updatePurchaseOrderDto: UpdatePurchaseOrderDto,
    @Req() req: AuthRequest
  ) {
    const updatedPO = await this.purchaseOrderService.updatePurchaseOrder(
      purchaseOrderId,
      updatePurchaseOrderDto,
      req.user.sub,
    );
    return {
      message: "Successfully updated purchase order",
      data: updatedPO,
    }
  }

  @UseGuards(AuthGuard)
  @Delete(':purchaseOrderId')
  async remove(@Param('purchaseOrderId') purchaseOrderId: string) {
    await this.purchaseOrderService.removePurchaseOrder(purchaseOrderId)
    return {
      message: "Successfully deleted purchase order",
    };
  }

}
