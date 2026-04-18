import {
    IsString,
    IsOptional,
    IsNumber,
    IsDateString,
    IsArray,
    ValidateNested,
    IsEnum,
    Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreatePurchaseOrderItemDto {
    @IsString()
    productId: string;

    @IsNumber()
    @Min(0)
    qty: number;

    @IsNumber()
    @Min(0)
    unitPrice: number;

    @IsNumber()
    @IsOptional()
    discount?: number;

    @IsNumber()
    @IsOptional()
    taxRate?: number;
}

export class CreatePurchaseOrderDto {
    @IsString()
    supplierId: string;

    @IsOptional()
    @IsString()
    @Trim()
    poNumber: string;

    @IsString()
    @IsOptional()
    purchaseRequestId?: string;

    @IsDateString()
    orderDate: string;

    @IsDateString()
    @IsOptional()
    expectedDate?: string;

    @IsNumber()
    @IsOptional()
    taxAmount?: number;

    @IsNumber()
    @IsOptional()
    discountAmount?: number;

    @IsString()
    @IsOptional()
    notes?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreatePurchaseOrderItemDto)
    items: CreatePurchaseOrderItemDto[];
}
