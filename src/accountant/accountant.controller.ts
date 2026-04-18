import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, Query } from '@nestjs/common';
import { AccountantService } from './accountant.service';
import { CreateAccountantDto } from './dto/create-accountant.dto';
import { UpdateAccountantDto } from './dto/update-accountant.dto';
import { CreateGeneralEntryDto } from './dto/create-entry.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { AuthRequest } from 'src/types/auth-request';
import { JournalService } from './service/journal.service';
import { StatementService } from './service/statement.service';

@Controller('accountants')
export class AccountantController {
  constructor(
    private readonly accountantService: AccountantService,
    private readonly journalService: JournalService,
    private readonly statementService: StatementService
  ) { }

  @UseGuards(AuthGuard)
  @Post('general-entry')
  async createGeneralEntry(@Request() req: AuthRequest, @Body() payload: CreateGeneralEntryDto) {
    const userId = req.user.sub;
    const generalEntry = await this.journalService.createGeneralEntry(payload, userId);
    return {
      message: "General entry created successfully",
      data: generalEntry,
    };
  }

  @UseGuards(AuthGuard)
  @Get('general-journal')
  async getGeneralJournal(@Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,) {
    const journals = await this.statementService.getGeneralJournal(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined);
    return {
      message: "General journal retrieved successfully",
      data: journals,
    };
  }

  @UseGuards(AuthGuard)
  @Get('general-ledger')
  async getGeneralLedger(@Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,) {
    const ledger = await this.statementService.getGeneralLedger(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined);
    return {
      message: "General ledger retrieved successfully",
      data: ledger,
    };
  }

  @UseGuards(AuthGuard)
  @Get('trial-balance')
  async getTrialBalance(@Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,) {
    const trialBalance = await this.statementService.getTrialBalance(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined);
    return {
      message: "Trial balance retrieved successfully",
      data: trialBalance,
    };
  }

  @UseGuards(AuthGuard)
  @Get('income-statement')
  async getIncomeStatement(@Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,) {
    const incomeStatement = await this.statementService.getIncomeStatement(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined);
    return {
      message: "Income statement retrieved successfully",
      data: incomeStatement,
    };
  }

  @UseGuards(AuthGuard)
  @Get('balance-sheet')
  async getBalanceSheet(@Query('endDate') endDate?: string) {
    const balanceSheet = await this.statementService.getBalanceSheet(
      endDate ? new Date(endDate) : undefined
    );

    return {
      message: "Balance sheet retrieved successfully",
      data: balanceSheet,
    };
  }

  @Post()
  create(@Body() createAccountantDto: CreateAccountantDto) {
    return this.accountantService.create(createAccountantDto);
  }

  @Get()
  findAll() {
    return this.accountantService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.accountantService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAccountantDto: UpdateAccountantDto) {
    return this.accountantService.update(+id, updateAccountantDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.accountantService.remove(+id);
  }
}
