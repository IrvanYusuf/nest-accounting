import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { validationOptions } from './common/pipes/validation-options';
import { SeedService } from './seed-service/seed-service.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(new ValidationPipe(validationOptions))
  app.setGlobalPrefix("api")

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1'
  })

  const seedService = app.get(SeedService);
  await seedService.seedAdmin();
  await seedService.seedChartOfAccounts();
  await seedService.seedUnits()
  await seedService.seedCategory()
  await seedService.seedBrand()
  await seedService.brandSector()
  await seedService.seedProduct()
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
