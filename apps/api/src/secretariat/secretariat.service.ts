import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class SecretariatService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  // Meetings
  listMeetings() { return this.prisma.meeting.findMany({ orderBy: { date: 'desc' }, include: { _count: { select: { attendance: true, minutes: true } } } }); }
  async getMeeting(id: string) {
    const m = await this.prisma.meeting.findUnique({ where: { id }, include: { attendance: true, minutes: true } });
    if (!m) throw new NotFoundException('Reunião não encontrada.');
    return m;
  }
  async createMeeting(dto: any, actorId?: string) {
    const m = await this.prisma.meeting.create({ data: { ...dto, date: new Date(dto.date), createdById: actorId } });
    await this.audit.log({ actorUserId: actorId, action: 'MEETING_CREATED', entityType: 'Meeting', entityId: m.id });
    return m;
  }
  async updateMeeting(id: string, dto: any, actorId?: string) {
    await this.getMeeting(id);
    const data: any = { ...dto }; if (dto.date) data.date = new Date(dto.date);
    const m = await this.prisma.meeting.update({ where: { id }, data });
    await this.audit.log({ actorUserId: actorId, action: 'MEETING_UPDATED', entityType: 'Meeting', entityId: id });
    return m;
  }
  async addAttendance(meetingId: string, dto: any) {
    await this.getMeeting(meetingId);
    return this.prisma.attendance.create({ data: { meetingId, ...dto } });
  }

  // Minutes
  listMinutes() { return this.prisma.minutes.findMany({ orderBy: { createdAt: 'desc' }, include: { meeting: true } }); }
  async createMinutes(dto: any, actorId?: string) {
    const m = await this.prisma.minutes.create({ data: { ...dto, createdById: actorId } });
    await this.audit.log({ actorUserId: actorId, action: 'MINUTES_CREATED', entityType: 'Minutes', entityId: m.id });
    return m;
  }
  async updateMinutes(id: string, dto: any, actorId?: string) {
    const existing = await this.prisma.minutes.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Acta não encontrada.');
    const m = await this.prisma.minutes.update({ where: { id }, data: dto });
    await this.audit.log({ actorUserId: actorId, action: 'MINUTES_UPDATED', entityType: 'Minutes', entityId: id });
    return m;
  }

  // Correspondence
  listCorrespondence() { return this.prisma.correspondence.findMany({ orderBy: { date: 'desc' } }); }
  async createCorrespondence(dto: any, actorId?: string) {
    const c = await this.prisma.correspondence.create({ data: { ...dto, date: new Date(dto.date), createdById: actorId } });
    await this.audit.log({ actorUserId: actorId, action: 'CORRESPONDENCE_CREATED', entityType: 'Correspondence', entityId: c.id });
    return c;
  }
  async updateCorrespondence(id: string, dto: any, actorId?: string) {
    const existing = await this.prisma.correspondence.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Correspondência não encontrada.');
    const data: any = { ...dto }; if (dto.date) data.date = new Date(dto.date);
    const c = await this.prisma.correspondence.update({ where: { id }, data });
    await this.audit.log({ actorUserId: actorId, action: 'CORRESPONDENCE_UPDATED', entityType: 'Correspondence', entityId: id });
    return c;
  }

  // Documents
  listDocuments() { return this.prisma.documentRecord.findMany({ orderBy: { createdAt: 'desc' } }); }
  async createDocument(dto: any, actorId?: string) {
    const d = await this.prisma.documentRecord.create({ data: { ...dto, createdBy: actorId } });
    await this.audit.log({ actorUserId: actorId, action: 'DOCUMENT_CREATED', entityType: 'DocumentRecord', entityId: d.id });
    return d;
  }
  async updateDocument(id: string, dto: any, actorId?: string) {
    const existing = await this.prisma.documentRecord.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Documento não encontrado.');
    const d = await this.prisma.documentRecord.update({ where: { id }, data: dto });
    await this.audit.log({ actorUserId: actorId, action: 'DOCUMENT_UPDATED', entityType: 'DocumentRecord', entityId: id });
    return d;
  }
}
