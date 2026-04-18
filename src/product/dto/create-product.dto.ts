import { Type } from "class-transformer";
import {
    IsDate,
    IsInt,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    Min
} from "class-validator";
import { Trim } from "src/common/decorators/trim.decorator";

export class CreateProductDto {
    @IsNotEmpty()
    @IsString()
    @Trim()
    name: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsNotEmpty()
    @IsString()
    @Trim()
    sku: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    price: number;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    purchasePrice: number;

    @IsNotEmpty()
    @IsInt()
    @Min(0)
    stock: number;

    @IsNotEmpty()
    @IsInt()
    @Min(0)
    minStock: number;

    @IsOptional()
    @Type(() => Date)
    @IsDate()
    expiryDate?: Date;

    @IsNotEmpty()
    @IsString()
    unitId: string;

    @IsNotEmpty()
    @IsString()
    categoryId: string;

    @IsNotEmpty()
    @IsString()
    brandId: string;

    @IsNotEmpty()
    @IsString()
    brandSectorId: string;
}