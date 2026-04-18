import { Type } from 'class-transformer';
import {
    IsArray,
    ValidateNested,
    IsNumber,
    IsOptional,
    IsEnum,
    IsString,
    IsDate,
} from 'class-validator';
import { JournalSource } from "src/generated/prisma/enums";

class EntryDetailsDto {
    @IsString()
    accountCode: string;

    @IsOptional()
    @IsNumber()
    debit?: number;

    @IsOptional()
    @IsNumber()
    credit?: number;
}

export class CreateGeneralEntryDto {
    @IsString()
    description: string;

    @Type(() => Date)
    @IsDate()
    date: Date;

    @IsEnum(JournalSource)
    source: JournalSource;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => EntryDetailsDto)
    details: EntryDetailsDto[];
}