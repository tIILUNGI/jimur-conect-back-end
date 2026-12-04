import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class OrganizationService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  private isGlobal(actor?: { id: string; permissions?: string[] }) {
    const p = actor?.permissions || [];
    return p.includes('users.manage') || p.includes('organization.manage') || p.includes('activities.review') || p.includes('reports.manage');
  }
  private async getScopedCommitteeIds(actor?: { id: string; permissions?: string[] }) {
    if (!actor?.id || this.isGlobal(actor)) return null;
    const rows = await this.prisma.committeeMember.findMany({ where: { userId: actor.id }, select: { committeeId: true } });
    return rows.map(r => r.committeeId);
  }
  private async assertCommitteeAccess(actor: { id: string; permissions?: string[] } | undefined, committeeId: string) {
    const scoped = await this.getScopedCommitteeIds(actor);
    if (scoped && !scoped.includes(committeeId)) throw new ForbiddenException('Sem permissão para aceder a esta comissão.');
  }

  // Committees
  async listCommittees(actor?: { id: string; permissions?: string[] }) {
    const scoped = await this.getScopedCommitteeIds(actor);
    return this.prisma.committee.findMany({
      where: scoped ? { id: { in: scoped.length ? scoped : ['__none__'] } } : undefined,
      orderBy: { name: 'asc' },
      include: { _count: { select: { members: true, activities: true } } },
    });
  }
  async createCommittee(dto: any, actorId?: string) {
    const c = await this.prisma.committee.create({ data: { name: dto.name, description: dto.description } });
    await this.audit.log({ actorUserId: actorId, action: 'COMMITTEE_CREATED', entityType: 'Committee', entityId: c.id });
    return c;
  }
  async updateCommittee(id: string, dto: any, actorId?: string) {
    await this.ensureCommittee(id);
    const c = await this.prisma.committee.update({ where: { id }, data: dto });
    await this.audit.log({ actorUserId: actorId, action: 'COMMITTEE_UPDATED', entityType: 'Committee', entityId: id });
    return c;
  }
  async removeCommittee(id: string, actorId?: string) {
    await this.ensureCommittee(id);
    await this.prisma.committee.delete({ where: { id } });
    await this.audit.log({ actorUserId: actorId, action: 'COMMITTEE_DELETED', entityType: 'Committee', entityId: id });
    return { ok: true };
  }
  private async ensureCommittee(id: string) { if (!await this.prisma.committee.findUnique({ where: { id } })) throw new NotFoundException('Comissão não encontrada.'); }

  // Classes
  listClasses() { return this.prisma.classGroup.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { members: true } } } }); }
  async createClass(dto: any, actorId?: string) {
    const c = await this.prisma.classGroup.create({ data: { name: dto.name, description: dto.description } });
    await this.audit.log({ actorUserId: actorId, action: 'CLASS_CREATED', entityType: 'ClassGroup', entityId: c.id });
    return c;
  }
  async updateClass(id: string, dto: any, actorId?: string) {
    if (!await this.prisma.classGroup.findUnique({ where: { id } })) throw new NotFoundException('Classe não encontrada.');
    const c = await this.prisma.classGroup.update({ where: { id }, data: dto });
    await this.audit.log({ actorUserId: actorId, action: 'CLASS_UPDATED', entityType: 'ClassGroup', entityId: id });
    return c;
  }
  async removeClass(id: string, actorId?: string) {
    if (!await this.prisma.classGroup.findUnique({ where: { id } })) throw new NotFoundException('Classe não encontrada.');
    await this.prisma.classGroup.delete({ where: { id } });
    await this.audit.log({ actorUserId: actorId, action: 'CLASS_DELETED', entityType: 'ClassGroup', entityId: id });
    return { ok: true };
  }

  // Leadership
  listLeadership() {
    return this.prisma.leadershipAssignment.findMany({
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
      include: { user: { select: { id: true, fullName: true, email: true } } },
    });
  }
  async createLeadership(dto: any, actorId?: string) {
    const l = await this.prisma.leadershipAssignment.create({
      data: {
        userId: dto.userId, title: dto.title, body: dto.body, mandate: dto.mandate,
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        isActive: dto.isActive ?? true, notes: dto.notes,
      },
      include: { user: { select: { id: true, fullName: true, email: true } } },
    });
    await this.audit.log({ actorUserId: actorId, action: 'LEADERSHIP_CREATED', entityType: 'LeadershipAssignment', entityId: l.id });
    return l;
  }
  async updateLeadership(id: string, dto: any, actorId?: string) {
    if (!await this.prisma.leadershipAssignment.findUnique({ where: { id } })) throw new NotFoundException('Atribuição não encontrada.');
    const data: any = { ...dto };
    if (dto.startDate) data.startDate = new Date(dto.startDate);
    if (dto.endDate) data.endDate = new Date(dto.endDate);
    const l = await this.prisma.leadershipAssignment.update({ where: { id }, data, include: { user: { select: { id: true, fullName: true, email: true } } } });
    await this.audit.log({ actorUserId: actorId, action: 'LEADERSHIP_UPDATED', entityType: 'LeadershipAssignment', entityId: id });
    return l;
  }
  async removeLeadership(id: string, actorId?: string) {
    if (!await this.prisma.leadershipAssignment.findUnique({ where: { id } })) throw new NotFoundException('Atribuição não encontrada.');
    await this.prisma.leadershipAssignment.delete({ where: { id } });
    await this.audit.log({ actorUserId: actorId, action: 'LEADERSHIP_DELETED', entityType: 'LeadershipAssignment', entityId: id });
    return { ok: true };
  }

  // Committee workspace
  async getCommittee(id: string, actor?: { id: string; permissions?: string[] }) {
    const c = await this.prisma.committee.findUnique({
      where: { id },
      include: {
        members: { include: { user: { select: { id: true, fullName: true, email: true } } }, orderBy: { createdAt: 'asc' } },
        _count: { select: { activities: true, reports: true } },
      },
    });
    if (!c) throw new NotFoundException('Comissão não encontrada.');
    await this.assertCommitteeAccess(actor, id);
    return c;
  }

  async getCommitteeWorkspace(id: string, actor?: { id: string; permissions?: string[] }) {
    const committee = await this.getCommittee(id, actor);
    const [activities, reports, pending, realized, notRealized] = await Promise.all([
      this.prisma.activity.findMany({
        where: { committeeId: id },
        orderBy: [{ plannedDate: 'desc' }, { createdAt: 'desc' }],
        take: 20,
        include: { committee: { select: { id: true, name: true } } },
      }),
      this.prisma.report.findMany({ where: { committeeId: id }, orderBy: { createdAt: 'desc' }, take: 10 }),
      this.prisma.activity.count({ where: { committeeId: id, executionStatus: 'PENDING' } }),
      this.prisma.activity.count({ where: { committeeId: id, executionStatus: 'REALIZED' } }),
      this.prisma.activity.count({ where: { committeeId: id, executionStatus: 'NOT_REALIZED' } }),
    ]);
    return {
      committee,
      stats: {
        members: committee.members.length,
        activities: committee._count.activities,
        reports: committee._count.reports,
        pending, realized, notRealized,
      },
      activities,
      reports,
    };
  }

  async listMyCommittees(userId: string) {
    return this.prisma.committee.findMany({
      where: { members: { some: { userId } }, isActive: true },
      orderBy: { name: 'asc' },
      include: { _count: { select: { members: true, activities: true } } },
    });
  }

  async addCommitteeMember(committeeId: string, dto: any, actorId?: string) {
    await this.ensureCommittee(committeeId);
    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException('Utilizador não encontrado.');
    const exists = await this.prisma.committeeMember.findUnique({ where: { committeeId_userId: { committeeId, userId: dto.userId } } }).catch(() => null);
    if (exists) throw new BadRequestException('Utilizador já é membro desta comissão.');
    const m = await this.prisma.committeeMember.create({
      data: { committeeId, userId: dto.userId, role: dto.role },
      include: { user: { select: { id: true, fullName: true, email: true } } },
    });
    await this.audit.log({ actorUserId: actorId, action: 'COMMITTEE_MEMBER_ADDED', entityType: 'CommitteeMember', entityId: m.id, metadata: { committeeId, userId: dto.userId, role: dto.role } });
    return m;
  }

  async removeCommitteeMember(committeeId: string, memberId: string, actorId?: string) {
    const m = await this.prisma.committeeMember.findFirst({ where: { id: memberId, committeeId } });
    if (!m) throw new NotFoundException('Membro da comissão não encontrado.');
    await this.prisma.committeeMember.delete({ where: { id: memberId } });
    await this.audit.log({ actorUserId: actorId, action: 'COMMITTEE_MEMBER_REMOVED', entityType: 'CommitteeMember', entityId: memberId, metadata: { committeeId } });
    return { ok: true };
  }

  async createCommitteeReport(committeeId: string, dto: any, actor?: { id: string; permissions?: string[] }) {
    await this.assertCommitteeAccess(actor, committeeId);
    const report = await this.prisma.report.create({
      data: {
        committeeId,
        title: dto.title,
        type: dto.type || 'SEMESTRAL',
        periodStart: dto.periodStart ? new Date(dto.periodStart) : null,
        periodEnd: dto.periodEnd ? new Date(dto.periodEnd) : null,
        status: 'SUBMITTED',
        content: dto.content || {},
        createdById: actor?.id,
      },
      include: { committee: true, createdBy: { select: { id: true, fullName: true } } },
    });
    await this.audit.log({ actorUserId: actor?.id, action: 'COMMITTEE_REPORT_SUBMITTED', entityType: 'Report', entityId: report.id, metadata: { committeeId } });
    return report;
  }
}
