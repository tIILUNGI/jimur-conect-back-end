import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

/** Quota anual: 250 Kz para a juventude em geral e 500 Kz para o Corpo Directivo. */
const GENERAL_QUOTA = 250;
const BOARD_QUOTA = 500;
const BOARD_PATTERN = /corpo\s*directivo|corpo\s*diretivo|directivo|diretivo|dire[cç][aã]o/i;

export function quotaAmountFor(member: { memberCategory?: string | null }) {
  return BOARD_PATTERN.test(member.memberCategory || '') ? BOARD_QUOTA : GENERAL_QUOTA;
}

@Injectable()
export class QuotasService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async list(year: number) {
    const members = await this.prisma.member.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { fullName: 'asc' },
      include: {
        classGroup: { select: { id: true, name: true } },
        quotaPayments: {
          where: { year },
          select: { id: true, amount: true, paidAt: true, note: true },
        },
      },
    });

    return members.map((member) => {
      const payment = member.quotaPayments[0] ?? null;
      return {
        id: member.id,
        fullName: member.fullName,
        memberNumber: member.memberNumber,
        memberCategory: member.memberCategory,
        classGroup: member.classGroup,
        amount: quotaAmountFor(member),
        paid: !!payment,
        payment,
      };
    });
  }

  async pay(memberId: string, year: number, actorId?: string) {
    const member = await this.prisma.member.findUnique({ where: { id: memberId } });
    if (!member) throw new NotFoundException('Membro não encontrado.');
    if (member.status !== 'ACTIVE') throw new BadRequestException('Apenas membros activos podem ter quota registada.');

    const existing = await this.prisma.quotaPayment.findUnique({ where: { memberId_year: { memberId, year } } });
    if (existing) return existing;

    const amount = quotaAmountFor(member);
    const paidAt = new Date();

    const payment = await this.prisma.$transaction(async (tx) => {
      const transaction = await tx.financialTransaction.create({
        data: {
          type: 'INCOME',
          description: `Quota ${year} — ${member.fullName}`,
          amount,
          date: paidAt,
          category: 'Quotas',
          sourceOrPayee: member.fullName,
          purpose: `Quota anual ${year}`,
          createdById: actorId,
        },
      });
      return tx.quotaPayment.create({
        data: {
          memberId,
          year,
          amount,
          paidAt,
          transactionId: transaction.id,
          createdById: actorId,
        },
        include: { transaction: true },
      });
    });

    await this.audit.log({
      actorUserId: actorId,
      action: 'QUOTA_PAYMENT_CREATED',
      entityType: 'QuotaPayment',
      entityId: payment.id,
      metadata: { memberId, year, amount },
    });
    return payment;
  }

  async undo(memberId: string, year: number, actorId?: string) {
    const payment = await this.prisma.quotaPayment.findUnique({ where: { memberId_year: { memberId, year } } });
    if (!payment) throw new NotFoundException('Pagamento de quota não encontrado.');

    await this.prisma.$transaction(async (tx) => {
      await tx.quotaPayment.delete({ where: { id: payment.id } });
      if (payment.transactionId) {
        await tx.financialTransaction.delete({ where: { id: payment.transactionId } }).catch(() => undefined);
      }
    });

    await this.audit.log({
      actorUserId: actorId,
      action: 'QUOTA_PAYMENT_REMOVED',
      entityType: 'QuotaPayment',
      entityId: payment.id,
      metadata: { memberId, year, amount: Number(payment.amount) },
    });
    return { ok: true };
  }
}
