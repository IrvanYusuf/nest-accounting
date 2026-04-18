import { Injectable, BadRequestException } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import { CreateGeneralEntryDto } from "../dto/create-entry.dto";

@Injectable()
export class JournalService {
    constructor(private prisma: PrismaService) { }

    async createGeneralEntry(payload: CreateGeneralEntryDto, userId: string) {
        const { date, description, source, details } = payload;

        let totalDebit = 0;
        let totalCredit = 0;
        for (const entry of details) {
            totalDebit += entry.debit || 0;
            totalCredit += entry.credit || 0;

            if ((entry.debit || 0) > 0 && (entry.credit || 0) > 0) {
                throw new BadRequestException(
                    "Tidak boleh ada debit dan credit dalam satu baris"
                );
            }
        }

        if (totalDebit !== totalCredit) {
            throw new BadRequestException(
                `Debit (${totalDebit}) harus balance dengan Credit (${totalCredit})`
            );
        }

        return this.prisma.$transaction(async (tx) => {

            const accountCodes = details.map((d) => d.accountCode);

            const accounts = await tx.account.findMany({
                where: {
                    code: { in: accountCodes },
                },
            });

            // 🔥 mapping code → id
            const accountMap = new Map(
                accounts.map((acc) => [acc.code, acc.id]),
            );

            for (const d of details) {
                if (!accountMap.get(d.accountCode)) {
                    throw new BadRequestException(
                        `Account code ${d.accountCode} tidak ditemukan`,
                    );
                }
            }

            const generalEntry = await tx.generalEntry.create({
                data: {
                    date,
                    description,
                    source,
                    entryBy: userId,
                },
            });

            await tx.entry.createMany({
                data: details.map((entry) => ({
                    generalEntryId: generalEntry.id,
                    accountId: accountMap.get(entry.accountCode)!,
                    debit: entry.debit || 0,
                    credit: entry.credit || 0,
                    userId,
                })),
            });

            return generalEntry;
        });
    }
}