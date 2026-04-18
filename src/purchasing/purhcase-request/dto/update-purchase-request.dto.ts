import { OmitType, PartialType } from "@nestjs/mapped-types";
import { CreatePurchaseRequestDto, PurchaseRequestItemDto } from "./create-purchase-request.dto";
import { Type } from "class-transformer";
import { IsArray, IsOptional, ValidateNested } from "class-validator";

export class UpdatePurchaseRequestItemDto extends PartialType(PurchaseRequestItemDto) {
    @IsOptional()
    id?: string;
}

export class UpdatePurchaseRequestDto extends PartialType(
    OmitType(CreatePurchaseRequestDto, [
        'requestNumber',
        'requestedBy',
        'approvedBy',
        'items',
        'status'
    ] as const),
) {
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => UpdatePurchaseRequestItemDto)
    items?: UpdatePurchaseRequestItemDto[];
}