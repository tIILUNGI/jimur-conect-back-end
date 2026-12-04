import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { FinanceService } from './finance.service';
import { CreateBudgetDto, CreateBudgetItemDto, CreateTransactionDto, UpdateTransactionDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('finance')
export class FinanceController {
  constructor(private svc: FinanceService) {}

  @Get('summary') @RequirePermissions(PERMISSIONS.FINANCE_VIEW) summary() { return this.svc.summary(); }
  @Get('budgets') @RequirePermissions(PERMISSIONS.FINANCE_VIEW) budgets() { return this.svc.listBudgets(); }
  @Post('budgets') @RequirePermissions(PERMISSIONS.FINANCE_MANAGE) createBudget(@Body() dto: CreateBudgetDto, @CurrentUser() u: AuthUser) { return this.svc.createBudget(dto, u.id); }
  @Post('budgets/:id/items') @RequirePermissions(PERMISSIONS.FINANCE_MANAGE) addItem(@Param('id') id: string, @Body() dto: CreateBudgetItemDto, @CurrentUser() u: AuthUser) { return this.svc.addBudgetItem(id, dto, u.id); }

  @Get('transactions') @RequirePermissions(PERMISSIONS.FINANCE_VIEW) txs() { return this.svc.listTransactions(); }
  @Post('transactions') @RequirePermissions(PERMISSIONS.FINANCE_MANAGE) createTx(@Body() dto: CreateTransactionDto, @CurrentUser() u: AuthUser) { return this.svc.createTransaction(dto, u.id); }
  @Patch('transactions/:id') @RequirePermissions(PERMISSIONS.FINANCE_MANAGE) updateTx(@Param('id') id: string, @Body() dto: UpdateTransactionDto, @CurrentUser() u: AuthUser) { return this.svc.updateTransaction(id, dto, u.id); }
}
