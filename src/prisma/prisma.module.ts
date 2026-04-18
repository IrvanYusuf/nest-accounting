import { ConfigModule } from '@nestjs/config';
import { PrismaService } from './prisma.service';
import { Global, Module } from "@nestjs/common"

@Global()
@Module({
    imports: [ConfigModule],
    exports: [PrismaService],
    providers: [PrismaService]
})
export class PrismaModule { }
