import {
    IsEmail,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateCustomerDto {
    @IsString()
    @Trim()
    @MaxLength(150)
    name: string;

    @IsOptional()
    @IsString()
    @Trim()
    @MaxLength(150)
    contactName?: string;

    @IsOptional()
    @IsEmail()
    @Trim()
    email?: string;

    @IsOptional()
    @IsString()
    @MaxLength(20)
    phoneNumber1?: string;

    @IsOptional()
    @IsString()
    @MaxLength(20)
    phoneNumber2?: string;

    @IsOptional()
    @IsString()
    address?: string;

    @IsOptional()
    @IsString()
    profile_url?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    region?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    city?: string;
}