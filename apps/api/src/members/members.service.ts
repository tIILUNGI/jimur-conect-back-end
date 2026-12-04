import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class MembersService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  list(q?: string) {
    return this.prisma.member.findMany({
      where: q ? { OR: [{ fullName: { contains: q, mode: 'insensitive' } }, { memberNumber: { contains: q, mode: 'insensitive' } }, { email: { contains: q, mode: 'insensitive' } }] } : undefined,
      orderBy: { fullName: 'asc' },
      include: { classGroup: true },
    });
  }

  async get(id: string) {
    const m = await this.prisma.member.findUnique({ where: { id }, include: { classGroup: true, events: { orderBy: { createdAt: 'desc' } } } });
    if (!m) throw new NotFoundException('Membro não encontrado.');
    return m;
  }

  async create(dto: any, actorId?: string) {
    const data: any = { ...dto };
    if (dto.birthDate) data.birthDate = new Date(dto.birthDate);
    if (dto.baptismDate) data.baptismDate = new Date(dto.baptismDate);
    if (dto.admissionDate) data.admissionDate = new Date(dto.admissionDate);
    const m = await this.prisma.member.create({ data, include: { classGroup: true } });
    await this.prisma.memberEvent.create({ data: { memberId: m.id, type: 'CREATED', details: 'Ficha criada', createdBy: actorId } });
    await this.audit.log({ actorUserId: actorId, action: 'MEMBER_CREATED', entityType: 'Member', entityId: m.id });
    return m;
  }

  async import(members: any[], actorId?: string) {
    const created: any[] = [];
    for (const member of members) created.push(await this.create(member, actorId));
    await this.audit.log({ actorUserId: actorId, action: 'MEMBERS_IMPORTED', entityType: 'Member', metadata: { count: created.length } });
    return { count: created.length, members: created };
  }

  async update(id: string, dto: any, actorId?: string) {
    await this.get(id);
    const data: any = { ...dto };
    if (dto.birthDate) data.birthDate = new Date(dto.birthDate);
    if (dto.baptismDate) data.baptismDate = new Date(dto.baptismDate);
    if (dto.admissionDate) data.admissionDate = new Date(dto.admissionDate);
    const m = await this.prisma.member.update({ where: { id }, data, include: { classGroup: true } });
    await this.prisma.memberEvent.create({ data: { memberId: id, type: 'UPDATED', details: 'Ficha actualizada', createdBy: actorId } });
    await this.audit.log({ actorUserId: actorId, action: 'MEMBER_UPDATED', entityType: 'Member', entityId: id });
    return m;
  }

  async remove(id: string, actorId?: string) {
    await this.get(id);
    await this.prisma.member.delete({ where: { id } });
    await this.audit.log({ actorUserId: actorId, action: 'MEMBER_DELETED', entityType: 'Member', entityId: id });
    return { ok: true };
  }
}
