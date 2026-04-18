import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";

@Injectable()
export class StatementService {
    constructor(private readonly prisma: PrismaService) { }

    async getGeneralJournal(startDate?: Date, endDate?: Date) {
        const now = new Date();

        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        if (!startDate && !endDate) {
            startDate = startOfMonth;
            endDate = endOfMonth;
        }

        if (startDate && !endDate) {
            endDate = startDate;
        }

        if (!startDate && endDate) {
            startDate = endDate;
        }
        const where: any = {};

        if (startDate && endDate) {
            where.date = {
                gte: startDate,
                lte: endDate,
            };
        }

        const journals = await this.prisma.generalEntry.findMany({
            where,
            orderBy: {
                date: 'asc',
            },
            include: {
                entries: {
                    include: {
                        account: true,
                    },
                },
            },
        });

        return journals.map((journal) => ({
            id: journal.id,
            date: journal.date,
            description: journal.description,
            source: journal.source,
            entries: journal.entries.map((entry) => ({
                accountCode: entry.account.code,
                accountName: entry.account.name,
                debit: entry.debit,
                credit: entry.credit,
            })),
        }));
    }

    async getGeneralLedger(startDate?: Date, endDate?: Date) {
        const now = new Date();

        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        if (!startDate && !endDate) {
            startDate = startOfMonth;
            endDate = endOfMonth;
        }

        const entries = await this.prisma.entry.findMany({
            where: {
                generalEntry: {
                    date: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
            },
            include: {
                account: true,
                generalEntry: true,
            },
            orderBy: [
                { accountId: 'asc' },
                { generalEntry: { date: 'asc' } },
            ],
        });

        const result: any = {};

        for (const entry of entries) {
            const nature = entry.account.nature; // 🔥 ASSET, LIABILITY, dll
            const accountCode = entry.account.code;

            if (!result[nature]) {
                result[nature] = [];
            }

            let accountGroup = result[nature].find(
                (acc) => acc.accountCode === accountCode,
            );

            if (!accountGroup) {
                accountGroup = {
                    accountCode: entry.account.code,
                    accountName: entry.account.name,
                    balance: 0,
                    transactions: [],
                };
                result[nature].push(accountGroup);
            }

            if (
                entry.account.nature === 'ASSET' ||
                entry.account.nature === 'EXPENSE'
            ) {
                accountGroup.balance += entry.debit - entry.credit;
            } else {
                accountGroup.balance += entry.credit - entry.debit;
            }

            accountGroup.transactions.push({
                date: entry.generalEntry.date,
                description: entry.generalEntry.description,
                debit: entry.debit,
                credit: entry.credit,
                balance: accountGroup.balance,
            });
        }

        return result;
    }

    async getTrialBalance(startDate?: Date, endDate?: Date) {
        const now = new Date();

        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        if (!startDate && !endDate) {
            startDate = startOfMonth;
            endDate = endOfMonth;
        }

        const entries = await this.prisma.entry.findMany({
            where: {
                generalEntry: {
                    date: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
            },
            include: {
                account: true,
            },
        });

        const accountMap: any = {};

        for (const entry of entries) {
            const key = entry.account.code;

            if (!accountMap[key]) {
                accountMap[key] = {
                    accountCode: entry.account.code,
                    accountName: entry.account.name,
                    nature: entry.account.nature,
                    debit: 0,
                    credit: 0,
                };
            }

            accountMap[key].debit += entry.debit;
            accountMap[key].credit += entry.credit;
        }

        const accounts = Object.values(accountMap);

        const totalDebit = accounts.reduce(
            (sum: number, acc: any) => sum + acc.debit,
            0,
        );

        const totalCredit = accounts.reduce(
            (sum: number, acc: any) => sum + acc.credit,
            0,
        );

        return {
            accounts,
            totalDebit,
            totalCredit,
            isBalanced: totalDebit === totalCredit,
        };
    }

    async getIncomeStatement(startDate?: Date, endDate?: Date) {
        const now = new Date();

        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);


        if (!startDate && !endDate) {
            startDate = startOfMonth;
            endDate = endOfMonth;
        }

        const entries = await this.prisma.entry.findMany({
            where: {
                generalEntry: {
                    date: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                account: {
                    nature: {
                        in: ['REVENUE', 'EXPENSE'],
                    },
                },
            },
            include: {
                account: true,
            },
        });

        let totalRevenue = 0;
        let totalExpense = 0;

        const revenueAccounts: any = {};
        const expenseAccounts: any = {};

        for (const entry of entries) {
            const acc = entry.account;

            // 🔥 REVENUE
            if (acc.nature === 'REVENUE') {
                const amount = entry.credit - entry.debit;

                totalRevenue += amount;

                if (!revenueAccounts[acc.code]) {
                    revenueAccounts[acc.code] = {
                        accountCode: acc.code,
                        accountName: acc.name,
                        total: 0,
                    };
                }

                revenueAccounts[acc.code].total += amount;
            }

            // 🔥 EXPENSE
            if (acc.nature === 'EXPENSE') {
                const amount = entry.debit - entry.credit;

                totalExpense += amount;

                if (!expenseAccounts[acc.code]) {
                    expenseAccounts[acc.code] = {
                        accountCode: acc.code,
                        accountName: acc.name,
                        total: 0,
                    };
                }

                expenseAccounts[acc.code].total += amount;
            }
        }

        return {
            revenue: Object.values(revenueAccounts),
            expense: Object.values(expenseAccounts),
            totalRevenue,
            totalExpense,
            netIncome: totalRevenue - totalExpense,
        };
    }

    async getBalanceSheet(endDate?: Date) {
        const now = new Date();
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);


        if (!endDate) {
            endDate = endOfMonth;
        }

        const entries = await this.prisma.entry.findMany({
            where: {
                generalEntry: {
                    date: {
                        lte: endDate,
                    },
                },
            },
            include: {
                account: true,
            },
        });

        const assetMap: any = {};
        const liabilityMap: any = {};
        const equityMap: any = {};

        let totalRevenue = 0;
        let totalExpense = 0;

        for (const entry of entries) {
            const acc = entry.account;
            const key = acc.code;

            // 🔥 ASSET
            if (acc.nature === 'ASSET') {
                if (!assetMap[key]) {
                    assetMap[key] = {
                        accountCode: acc.code,
                        accountName: acc.name,
                        balance: 0,
                    };
                }

                assetMap[key].balance += entry.debit - entry.credit;
            }

            // 🔥 LIABILITY
            if (acc.nature === 'LIABILITY') {
                if (!liabilityMap[key]) {
                    liabilityMap[key] = {
                        accountCode: acc.code,
                        accountName: acc.name,
                        balance: 0,
                    };
                }

                liabilityMap[key].balance += entry.credit - entry.debit;
            }

            // 🔥 EQUITY
            if (acc.nature === 'EQUITY') {
                if (!equityMap[key]) {
                    equityMap[key] = {
                        accountCode: acc.code,
                        accountName: acc.name,
                        balance: 0,
                    };
                }

                equityMap[key].balance += entry.credit - entry.debit;
            }

            // 🔥 REVENUE
            if (acc.nature === 'REVENUE') {
                totalRevenue += entry.credit - entry.debit;
            }

            // 🔥 EXPENSE
            if (acc.nature === 'EXPENSE') {
                totalExpense += entry.debit - entry.credit;
            }
        }

        // 🔥 retained earnings
        const netIncome = totalRevenue - totalExpense;

        equityMap['RETAINED'] = {
            accountCode: 'RETAINED',
            accountName: 'Laba Ditahan',
            balance: netIncome,
        };

        const assets = Object.values(assetMap);
        const liabilities = Object.values(liabilityMap) as any[];
        const equity = Object.values(equityMap) as any[];

        const totalAssets = assets.reduce((sum: number, a: any) => sum + a.balance, 0);
        const totalLiabilities = liabilities.reduce((sum: number, l: any) => sum + l.balance, 0);
        const totalEquity = equity.reduce((sum: number, e: any) => sum + e.balance, 0);

        return {
            assets,
            liabilities,
            equity,
            totalAssets,
            totalLiabilities,
            totalEquity,
            isBalanced: totalAssets === totalLiabilities + totalEquity,
        };
    }
}