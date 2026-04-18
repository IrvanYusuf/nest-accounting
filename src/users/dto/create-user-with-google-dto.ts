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
import { UserRole } from './create-user-dto';

export class CreateUserWithGoogleDto {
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

    @IsOptional()
    @Trim()
    @MinLength(6)
    password: string;

    @IsString()
    @MaxLength(50)
    @IsOptional()
    username?: string;
}