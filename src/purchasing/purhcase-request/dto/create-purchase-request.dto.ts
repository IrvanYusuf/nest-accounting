import { Type } from "class-transformer";
import { IsDate, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min, ValidateNested } from "class-validator";
import { Trim } from "src/common/decorators/trim.decorator";
import { StatusPurchaseRequest } from "src/generated/prisma/enums";

export class PurchaseRequestItemDto {
    @IsNotEmpty()
    @IsString()
    @Trim()
    productId: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    quantity: number;

    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    unitPrice: number;

    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    totalPrice?: number;
}

export class CreatePurchaseRequestDto {
    @IsNotEmpty()
    @IsString()
    @Trim()
    description: string;

    @IsOptional()
    @IsString()
    @Trim()
    requestNumber: string;

    @IsNotEmpty()
    @Type(() => Date)
    @IsDate()
    date: Date;

    @IsNotEmpty()
    @IsString()
    @Trim()
    requestedBy: string;

    @IsOptional()
    @IsString()
    @Trim()
    approvedBy?: string;

    @IsOptional()
    @IsEnum(StatusPurchaseRequest)
    status: StatusPurchaseRequest = StatusPurchaseRequest.PENDING;

    @IsNotEmpty()
    @ValidateNested({ each: true })
    @Type(() => PurchaseRequestItemDto)
    items: PurchaseRequestItemDto[]
}