import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

type Actor = { id: string; permissions?: string[] };

@Injectable()
export class CommitteeOperationsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  private async access(committeeId: string, actor: Actor) {
    const global = (actor.permissions || []).some((p) => ['organization.manage', 'activities.review', 'reports.manage', 'users.manage'].includes(p));
    if (!global) {
      const member = await this.prisma.committeeMember.findUnique({ where: { committeeId_userId: { committeeId, userId: actor.id } } });
      if (!member) throw new ForbiddenException('Sem permissão para esta comissão.');
    }
  }

  async overview(committeeId: string, actor: Actor) {
    await this.access(committeeId, actor);
    const [meetings, requests, documents, messages] = await Promise.all([
      this.prisma.committeeMeeting.findMany({ where: { committeeId }, orderBy: { date: 'desc' }, take: 20 }),
      this.prisma.committeeResourceRequest.findMany({ where: { committeeId }, orderBy: { createdAt: 'desc' }, take: 20 }),
      this.prisma.committeeDocument.findMany({ where: { committeeId }, orderBy: { createdAt: 'desc' }, take: 30 }),
      this.prisma.committeeMessage.findMany({ where: { committeeId }, orderBy: { createdAt: 'desc' }, take: 20, include: { createdBy: { select: { fullName: true } } } }),
    ]);
    return { meetings, requests, documents, messages };
  }

  async meeting(committeeId: string, dto: any, actor: Actor) {
    await this.access(committeeId, actor);
    const row = await this.prisma.committeeMeeting.create({ data: { committeeId, title: dto.title, date: new Date(dto.date), location: dto.location, agenda: dto.agenda, minutes: dto.minutes, decisions: dto.decisions, status: dto.status || 'SCHEDULED', createdById: actor.id } });
    await this.audit.log({ actorUserId: actor.id, action: 'COMMITTEE_MEETING_CREATED', entityType: 'CommitteeMeeting', entityId: row.id, metadata: { committeeId } });
    return row;
  }

  async updateMeeting(id: string, dto: any, actor: Actor) {
    const existing = await this.prisma.committeeMeeting.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Reunião da comissão não encontrada.');
    await this.access(existing.committeeId, actor);
    const data: any = { ...dto };
    if (dto.date) data.date = new Date(dto.date);
    const row = await this.prisma.committeeMeeting.update({ where: { id }, data });
    await this.audit.log({ actorUserId: actor.id, action: 'COMMITTEE_MEETING_UPDATED', entityType: 'CommitteeMeeting', entityId: id });
    return row;
  }

  async requestResource(committeeId: string, dto: any, actor: Actor) {
    await this.access(committeeId, actor);
    const row = await this.prisma.committeeResourceRequest.create({ data: { committeeId, title: dto.title, description: dto.description, estimatedCost: dto.estimatedCost === '' || dto.estimatedCost == null ? null : Number(dto.estimatedCost), status: 'SUBMITTED' } });
    await this.audit.log({ actorUserId: actor.id, action: 'COMMITTEE_RESOURCE_REQUESTED', entityType: 'CommitteeResourceRequest', entityId: row.id, metadata: { committeeId } });
    return row;
  }

  async updateResource(id: string, dto: any, actor: Actor) {
    const existing = await this.prisma.committeeResourceRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Pedido de recurso não encontrado.');
    await this.access(existing.committeeId, actor);
    const row = await this.prisma.committeeResourceRequest.update({ where: { id }, data: { status: dto.status, decisionNotes: dto.decisionNotes } });
    await this.audit.log({ actorUserId: actor.id, action: 'COMMITTEE_RESOURCE_UPDATED', entityType: 'CommitteeResourceRequest', entityId: id });
    return row;
  }

  async document(committeeId: string, dto: any, actor: Actor) {
    await this.access(committeeId, actor);
    const row = await this.prisma.committeeDocument.create({ data: { committeeId, title: dto.title, category: dto.category, year: dto.year ? Number(dto.year) : null, semester: dto.semester ? Number(dto.semester) : null, activityId: dto.activityId || null, filePath: dto.filePath, notes: dto.notes, uploadedById: actor.id } });
    await this.audit.log({ actorUserId: actor.id, action: 'COMMITTEE_DOCUMENT_ADDED', entityType: 'CommitteeDocument', entityId: row.id, metadata: { committeeId, category: dto.category } });
    return row;
  }

  async message(committeeId: string, dto: any, actor: Actor) {
    await this.access(committeeId, actor);
    const row = await this.prisma.committeeMessage.create({ data: { committeeId, subject: dto.subject, content: dto.content, kind: dto.kind || 'INTERNAL', createdById: actor.id }, include: { createdBy: { select: { fullName: true } } } });
    await this.audit.log({ actorUserId: actor.id, action: 'COMMITTEE_MESSAGE_CREATED', entityType: 'CommitteeMessage', entityId: row.id, metadata: { committeeId } });
    return row;
  }
}
