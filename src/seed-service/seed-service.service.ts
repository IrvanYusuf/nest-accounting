import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";
import * as bcrypt from "bcrypt"
import { UserRole } from "src/users/dto/create-user-dto";
import { AccountNature, AccountType, ExpenseType } from "src/generated/prisma/enums";
import { CreateProductDto } from "src/product/dto/create-product.dto";

@Injectable()
export class SeedService {
    constructor(private prisma: PrismaService) { }

    async seedAdmin() {
        const email = 'admin@gmail.com';

        const existing = await this.prisma.user.findUnique({
            where: { email },
        });

        if (!existing) {
            const hashed = await bcrypt.hash('admin123', 10);

            await this.prisma.user.create({
                data: {
                    name: 'Super Admin',
                    username: 'superadmin',
                    email,
                    password: hashed,
                    role: UserRole.SUPER_ADMIN,
                },
            });

            console.log('✅ Admin seeded');
        }
    }

    async seedChartOfAccounts() {
        const accounts = [
            {
                code: '101',
                name: 'Kas',
                nature: AccountNature.ASSET,
                type: AccountType.CURRENT,
            },
            {
                code: '102',
                name: 'Piutang Usaha',
                nature: AccountNature.ASSET,
                type: AccountType.CURRENT,
            },
            {
                code: '103',
                name: 'Tanah',
                nature: AccountNature.ASSET,
                type: AccountType.FIXED,
            },
            {
                code: '104',
                name: 'Bangunan',
                nature: AccountNature.ASSET,
                type: AccountType.FIXED,
            },
            {
                code: '105',
                name: 'Peralatan Kantor',
                nature: AccountNature.ASSET,
                type: AccountType.FIXED,
            },
            {
                code: '201',
                name: 'Hutang Usaha',
                nature: AccountNature.LIABILITY,
                type: AccountType.CURRENT,
            },
            {
                code: '202',
                name: 'Hutang Wesel',
                nature: AccountNature.LIABILITY,
                type: AccountType.CURRENT,
            },
            {
                code: '301',
                name: 'Modal Usaha',
                nature: AccountNature.EQUITY,
                type: AccountType.NON_CURRENT,
            },
            {
                code: '401',
                name: 'Pendapatan Penjualan',
                nature: AccountNature.REVENUE,
                type: AccountType.CURRENT,
            },
            {
                code: '402',
                name: 'Pendapatan Jasa',
                nature: AccountNature.REVENUE,
                type: AccountType.CURRENT,
            },
            {
                code: '501',
                name: 'Beban Gaji',
                nature: AccountNature.EXPENSE,
                type: AccountType.CURRENT,
                expenseType: ExpenseType.CASH,
            },
            {
                code: '502',
                name: 'Beban Telepon',
                nature: AccountNature.EXPENSE,
                type: AccountType.CURRENT,
                expenseType: ExpenseType.CASH,
            },
            {
                code: '503',
                name: 'Beban Administrasi',
                nature: AccountNature.EXPENSE,
                type: AccountType.CURRENT,
                expenseType: ExpenseType.CASH,
            },
            {
                code: '504',
                name: 'Beban Listrik & Air',
                nature: AccountNature.EXPENSE,
                type: AccountType.CURRENT,
                expenseType: ExpenseType.CASH,
            },
            {
                code: '505',
                name: 'Beban Iklan',
                nature: AccountNature.EXPENSE,
                type: AccountType.CURRENT,
                expenseType: ExpenseType.CASH,
            },
        ];

        for (const acc of accounts) {
            const exists = await this.prisma.account.findUnique({
                where: { code: acc.code },
            });

            if (!exists) {
                await this.prisma.account.create({
                    data: {
                        expenseType: ExpenseType.NONE, // default
                        ...acc,
                    },
                });

                console.log(`✅ Account ${acc.code} created`);
                console.log('🔥 Chart of Accounts seeded');
            }
        }

    }

    async seedUnits() {
        const units = [
            { name: 'Pieces', symbol: 'pcs' },
            { name: 'Kilogram', symbol: 'kg' },
            { name: 'Gram', symbol: 'g' },
            { name: 'Liter', symbol: 'l' },
            { name: 'Milliliter', symbol: 'ml' },
            { name: 'Meter', symbol: 'm' },
            { name: 'Centimeter', symbol: 'cm' },
            { name: 'Box', symbol: 'box' },
            { name: 'Dus', symbol: 'dus' },
            { name: 'Pack', symbol: 'pack' },
            { name: 'Unit', symbol: 'unit' },
            { name: 'Botol', symbol: 'btl' },
            { name: 'Bungkus', symbol: 'bks' },
        ];

        for (const unit of units) {
            const exists = await this.prisma.unit.findFirst({
                where: { symbol: unit.symbol },
            });

            if (!exists) {
                await this.prisma.unit.create({
                    data: unit,
                });

                console.log(`✅ Unit ${unit.symbol} created`);
                console.log('🔥 Units seeded');
            }
        }

    }

    async seedCategory() {
        const categories = [
            {
                name: "Sembako",
                description: "Kebutuhan pokok sehari-hari seperti beras, gula, minyak",
            },
            {
                name: "Minuman",
                description: "Air mineral, teh, kopi, dan minuman lainnya",
            },
            {
                name: "Makanan Instan",
                description: "Mie instan, sarden, makanan cepat saji",
            },
            {
                name: "Snack & Cemilan",
                description: "Keripik, biskuit, permen, coklat",
            },
            {
                name: "Alat Mandi",
                description: "Sabun, shampoo, sikat gigi, pasta gigi",
            },
            {
                name: "Kebersihan Rumah",
                description: "Deterjen, sabun cuci piring, pembersih lantai",
            },
            {
                name: "Perawatan Tubuh",
                description: "Lotion, deodorant, skincare",
            },
            {
                name: "Perlengkapan Bayi",
                description: "Popok, susu bayi, minyak telon",
            },
            {
                name: "Obat & Kesehatan",
                description: "Vitamin, obat ringan, alat kesehatan",
            },
            {
                name: "Bumbu Dapur",
                description: "Garam, lada, penyedap, saus",
            },
        ];

        for (const category of categories) {
            const exists = await this.prisma.category.findFirst({
                where: { name: category.name },
            });

            if (!exists) {
                await this.prisma.category.create({
                    data: category,
                });

                console.log(`✅ Category ${category.name} created`);
            }
        }
    }

    async seedBrand() {
        const brands = [
            { name: "Indofood" },
            { name: "Unilever" },
            { name: "Wings Group" },
            { name: "Mayora" },
            { name: "Nestlé" },
            { name: "Kapal Api" },
            { name: "ABC" },
            { name: "Sasa" },
            { name: "Cussons" },
            { name: "Kalbe" },
        ];

        for (const brand of brands) {
            const exists = await this.prisma.brand.findFirst({
                where: { name: brand.name },
            });

            if (!exists) {
                await this.prisma.brand.create({
                    data: brand,
                });

                console.log(`✅ Brand ${brand.name} created`);
            }
        }
    }

    async brandSector() {
        const brandSectors = [
            { name: "Makanan & Minuman" },
            { name: "Perawatan Pribadi" },
            { name: "Kebutuhan Rumah Tangga" },
            { name: "Kesehatan & Farmasi" },
            { name: "Produk Bayi & Anak" },
            { name: "Bumbu & Bahan Masak" },
        ];

        for (const sector of brandSectors) {
            const exists = await this.prisma.brandSector.findFirst({
                where: { name: sector.name },
            });

            if (!exists) {
                await this.prisma.brandSector.create({
                    data: sector,
                });

                console.log(`✅ Brand Sector ${sector.name} created`);
            }
        }
    }

    async seedProduct() {
        // ambil semua master data
        const units = await this.prisma.unit.findMany();
        const categories = await this.prisma.category.findMany();
        const brands = await this.prisma.brand.findMany();
        const sectors = await this.prisma.brandSector.findMany();

        // helper
        const getUnit = (symbol: string) => units.find(u => u.symbol === symbol)?.id;
        const getCategory = (name: string) => categories.find(c => c.name === name)?.id;
        const getBrand = (name: string) => brands.find(b => b.name === name)?.id;
        const getSector = (name: string) => sectors.find(s => s.name === name)?.id;

        const products: CreateProductDto[] = [
            {
                name: "Indomie Goreng",
                sku: "SKU-INDO-001",
                price: 3500,
                purchasePrice: 3000,
                stock: 100,
                minStock: 10,
                unitId: getUnit("pcs")!,
                categoryId: getCategory("Makanan Instan")!,
                brandId: getBrand("Indofood")!,
                brandSectorId: getSector("Makanan & Minuman")!,
            },
            {
                name: "Aqua Botol 600ml",
                sku: "SKU-AQUA-001",
                price: 4000,
                purchasePrice: 3000,
                stock: 100,
                minStock: 20,
                unitId: getUnit("btl")!,
                categoryId: getCategory("Minuman")!,
                brandId: getBrand("Nestlé")!,
                brandSectorId: getSector("Makanan & Minuman")!,
            },
            {
                name: "Lifebuoy Sabun",
                sku: "SKU-LIFE-001",
                price: 5000,
                purchasePrice: 4000,
                stock: 80,
                minStock: 10,
                unitId: getUnit("pcs")!,
                categoryId: getCategory("Alat Mandi")!,
                brandId: getBrand("Unilever")!,
                brandSectorId: getSector("Perawatan Pribadi")!,
            },
            {
                name: "Rinso Deterjen 800g",
                sku: "SKU-RINSO-001",
                price: 15000,
                purchasePrice: 13000,
                stock: 50,
                minStock: 5,
                unitId: getUnit("bks")!,
                categoryId: getCategory("Kebersihan Rumah")!,
                brandId: getBrand("Unilever")!,
                brandSectorId: getSector("Kebutuhan Rumah Tangga")!,
            },
            {
                name: "Gula Pasir 1kg",
                sku: "SKU-GULA-001",
                price: 14000,
                purchasePrice: 13000,
                stock: 70,
                minStock: 10,
                unitId: getUnit("kg")!,
                categoryId: getCategory("Sembako")!,
                brandId: getBrand("Wings Group")!,
                brandSectorId: getSector("Bumbu & Bahan Masak")!,
            },
        ];

        for (const product of products) {
            // validasi relasi (penting!)
            if (
                !product.unitId ||
                !product.categoryId ||
                !product.brandId ||
                !product.brandSectorId
            ) {
                console.log(`❌ Skip product ${product.name} (relasi tidak lengkap)`);
                continue;
            }

            const exists = await this.prisma.product.findUnique({
                where: { sku: product.sku },
            });

            if (!exists) {
                await this.prisma.product.create({
                    data: product,
                });

                console.log(`✅ Product ${product.name} created`);
            }
        }
    }
}