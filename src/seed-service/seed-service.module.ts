import { Module } from "@nestjs/common";
import { SeedService } from "./seed-service.service";

@Module({
    exports: [SeedService]
})
export class SeedServiceModule { }