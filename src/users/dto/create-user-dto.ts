import { Transform } from 'class-transformer';
import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
    IsDateString,
    IsEnum,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export enum UserRole {
    SUPER_ADMIN = 'SUPER_ADMIN',
    STAFF = 'STAFF',
    ADMIN = 'ADMIN',
}

export class CreateUserDto {
    @IsNotEmpty()
    @Trim()
    @IsString()
    @MaxLength(100)
    name: string;

    @IsNotEmpty()
    @Trim()
    @IsEmail()
    email: string;

    @IsOptional()
    @IsString()
    avatar?: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    bio?: string;

    @IsOptional()
    @IsDateString()
    birthDate?: string;

    @IsEnum(UserRole)
    role: UserRole = UserRole.STAFF;

    @IsNotEmpty()
    @Trim()
    @MinLength(6)
    password: string;

    @IsString()
    @MaxLength(50)
    @IsOptional()
    username?: string;
}