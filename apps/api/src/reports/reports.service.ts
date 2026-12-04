import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}
  list() { return this.prisma.report.findMany({ orderBy: { createdAt: 'desc' }, include: { committee: true, createdBy: { select: { id: true, fullName: true } } } }); }
  create(dto: any, actorId?: string) { return this.prisma.report.create({ data: { ...dto, createdById: actorId, periodStart: dto.periodStart ? new Date(dto.periodStart) : null, periodEnd: dto.periodEnd ? new Date(dto.periodEnd) : null } }); }
  get(id: string) { return this.prisma.report.findUnique({ where: { id }, include: { committee: true } }); }
  async exportCsv() {
    const rows = await this.prisma.report.findMany({ orderBy: { createdAt: 'desc' }, include: { committee: true, createdBy: { select: { fullName: true } } } });
    const esc = (v: any) => {
      const s = v === null || v === undefined ? '' : String(v);
      return /[;"\n,]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = ['Título', 'Tipo', 'Estado', 'Comissão', 'Autor', 'Início', 'Fim', 'Criado em'];
    const lines = rows.map((r) => [
      r.title, r.type, r.status, r.committee?.name ?? '', r.createdBy?.fullName ?? '',
      r.periodStart ? r.periodStart.toISOString().slice(0, 10) : '',
      r.periodEnd ? r.periodEnd.toISOString().slice(0, 10) : '',
      r.createdAt.toISOString().slice(0, 10),
    ].map(esc).join(';'));
    return [header.join(';'), ...lines].join('\n');
  }
}
