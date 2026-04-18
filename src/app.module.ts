import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from "@nestjs/config"
import { AuthModule } from './auth/auth.module';
import appConfig from './auth/app.config';
import { GoogleStrategy } from './auth/strategies/google.strategy';
import { SeedService } from './seed-service/seed-service.service';
import { AccountantModule } from './accountant/accountant.module';
import { SupplierModule } from './supplier/supplier.module';
import { CustomerModule } from './customer/customer.module';
import { PurhcaseRequestModule } from './purchasing/purhcase-request/purhcase-request.module';
import { ProductModule } from './product/product.module';
import { BrandModule } from './master/brand/brand.module';
import { UnitModule } from './master/unit/unit.module';
import { BrandSectorModule } from './master/brand-sector/brand-sector.module';
import { CategoryModule } from './master/category/category.module';
import { PurchaseOrderModule } from './purchasing/purchase-order/purchase-order.module';

@Module({
  imports: [UsersModule, PrismaModule,
    ConfigModule.forRoot({ isGlobal: true, load: [appConfig] }),
    AuthModule,
    AccountantModule,
    SupplierModule,
    CustomerModule,
    PurhcaseRequestModule,
    ProductModule,
    BrandModule,
    UnitModule,
    BrandSectorModule,
    CategoryModule,
    PurchaseOrderModule],
  controllers: [AppController],
  providers: [AppService, GoogleStrategy, SeedService],
})
export class AppModule { }
