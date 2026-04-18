import { IsEnum, IsNotEmpty, IsString, ValidateIf } from "class-validator";
import { Trim } from "src/common/decorators/trim.decorator";
import { StatusPurchaseRequest } from "src/generated/prisma/enums";

export class ChangeStatusPurchaseRequestDto {

    @IsNotEmpty()
    @IsEnum(StatusPurchaseRequest)
    @Trim()
    status: string;

    @ValidateIf((o) => o.status === StatusPurchaseRequest.REJECTED)
    @IsString()
    @Trim()
    reasonRejected: string
}