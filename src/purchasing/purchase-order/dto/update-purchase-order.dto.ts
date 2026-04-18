import { OmitType, PartialType } from "@nestjs/mapped-types";
import { Type } from "class-transformer";
import { IsArray, IsOptional, ValidateNested } from "class-validator";
import { CreatePurchaseOrderDto, CreatePurchaseOrderItemDto } from "./create-purchase-order.dto";

export class UpdatePurchaseOrderItemDto extends PartialType(CreatePurchaseOrderItemDto) {
    @IsOptional()
    id?: string;
}

export class UpdatePurchaseOrderDto extends PartialType(
    OmitType(CreatePurchaseOrderDto, [
        'poNumber',
        'purchaseRequestId',
        'items',
    ] as const),
) {
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => UpdatePurchaseOrderItemDto)
    items?: UpdatePurchaseOrderItemDto[];
}