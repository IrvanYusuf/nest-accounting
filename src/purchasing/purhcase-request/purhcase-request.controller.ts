import { Body, Controller, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { PurhcaseRequestService } from './purhcase-request.service';
import { AuthGuard } from 'src/auth/auth.guard';
import { CreatePurchaseRequestDto } from './dto/create-purchase-request.dto';
import { UpdatePurchaseRequestDto } from './dto/update-purchase-request.dto';
import { AuthRequest } from 'src/types/auth-request';
import { ChangeStatusPurchaseRequestDto } from './dto/change-status-purchase-request.dto';

@Controller('purchasings/purhcase-request')
export class PurhcaseRequestController {
  constructor(private readonly purhcaseRequestService: PurhcaseRequestService) { }

  @UseGuards(AuthGuard)
  @Post()
  async create(@Body() payload: CreatePurchaseRequestDto) {
    const purchaseRequest = await this.purhcaseRequestService.createPurchaseRequest(payload)

    return {
      "message": "Success create purchase request",
      "data": purchaseRequest
    }
  }

  @UseGuards(AuthGuard)
  @Get()
  async findAll(@Query('page') page: string,
    @Query('limit') limit: string,
    @Query('search') search?: string) {
    const purchseRequests = await this.purhcaseRequestService.findAll(
      Number(page) || 1,
      Number(limit) || 10,
      search
    )

    return {
      message: "Successfully get purchse requests",
      ...purchseRequests
    };
  }

  @UseGuards(AuthGuard)
  @Put(':purchaseRequestId')
  async update(
    @Param('purchaseRequestId') purchaseRequestId: string,
    @Body() payload: UpdatePurchaseRequestDto,
    @Req() req: AuthRequest) {
    const purchaseRequestUpdated = await this.purhcaseRequestService.update(
      purchaseRequestId,
      payload,
      req.user.sub
    )

    return {
      "message": "Success update purchase request",
      "data": purchaseRequestUpdated
    }
  }

  @UseGuards(AuthGuard)
  @Post(':purchaseRequestId/change-status')
  async changeStatus(
    @Param('purchaseRequestId') purchaseRequestId: string,
    @Req() req: AuthRequest,
    @Body() payload: ChangeStatusPurchaseRequestDto
  ) {
    const changed = await this.purhcaseRequestService.changeStatus(
      purchaseRequestId,
      req.user.sub,
      payload
    )

    return {
      "message": "Success change status purchase request",
      "data": changed
    }
  }

  @UseGuards(AuthGuard)
  @Get(':purchaseRequestId')
  async findOne(
    @Param('purchaseRequestId') purchaseRequestId: string
  ) {
    const purchaseRequest = await this.purhcaseRequestService.findOne(purchaseRequestId)
    return {
      "message": "Success get purchase request",
      "data": purchaseRequest
    }
  }

  @UseGuards(AuthGuard)
  @Get('generate-number')
  async generateRequestNumber() {
    const numberGenerate = await this.purhcaseRequestService.generateRequestNumber()
    return {
      message: "Success generate request number",
      data: numberGenerate
    }
  }
}
