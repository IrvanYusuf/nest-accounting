import { Module } from '@nestjs/common';
import { AccountantService } from './accountant.service';
import { AccountantController } from './accountant.controller';
import { JournalService } from './service/journal.service';
import { StatementService } from './service/statement.service';

@Module({
  controllers: [AccountantController],
  providers: [AccountantService, JournalService, StatementService],
})
export class AccountantModule { }
