import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class FinanceService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  listBudgets() { return this.prisma.budget.findMany({ orderBy: { year: 'desc' }, include: { items: true } }); }
  createBudget(dto: any, actorId?: string) { return this.prisma.budget.create({ data: dto }).then(async (b) => { await this.audit.log({ actorUserId: actorId, action: 'BUDGET_CREATED', entityType: 'Budget', entityId: b.id }); return b; }); }
  async addBudgetItem(budgetId: string, dto: any, actorId?: string) {
    if (!await this.prisma.budget.findUnique({ where: { id: budgetId } })) throw new NotFoundException('Orçamento não encontrado.');
    const item = await this.prisma.budgetItem.create({ data: { budgetId, ...dto } });
    await this.audit.log({ actorUserId: actorId, action: 'BUDGET_ITEM_CREATED', entityType: 'BudgetItem', entityId: item.id });
    return item;
  }

  listTransactions() { return this.prisma.financialTransaction.findMany({ orderBy: { date: 'desc' } }); }
  async createTransaction(dto: any, actorId?: string) {
    const t = await this.prisma.financialTransaction.create({ data: { ...dto, date: new Date(dto.date), createdById: actorId } });
    await this.audit.log({ actorUserId: actorId, action: 'FINANCIAL_TRANSACTION_CREATED', entityType: 'FinancialTransaction', entityId: t.id, metadata: { type: dto.type, amount: dto.amount } });
    return t;
  }
  async updateTransaction(id: string, dto: any, actorId?: string) {
    const existing = await this.prisma.financialTransaction.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Movimento não encontrado.');
    const data: any = { ...dto }; if (dto.date) data.date = new Date(dto.date);
    const t = await this.prisma.financialTransaction.update({ where: { id }, data });
    await this.audit.log({ actorUserId: actorId, action: 'FINANCIAL_TRANSACTION_UPDATED', entityType: 'FinancialTransaction', entityId: id });
    return t;
  }

  async summary() {
    const [income, expense] = await Promise.all([
      this.prisma.financialTransaction.aggregate({ where: { type: 'INCOME' }, _sum: { amount: true } }),
      this.prisma.financialTransaction.aggregate({ where: { type: 'EXPENSE' }, _sum: { amount: true } }),
    ]);
    const totalIncome = Number(income._sum.amount || 0);
    const totalExpense = Number(expense._sum.amount || 0);
    return { totalIncome, totalExpense, balance: totalIncome - totalExpense };
  }
}
