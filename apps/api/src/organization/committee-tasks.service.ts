import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

type Actor = { id: string; permissions?: string[] };

@Injectable()
export class CommitteeTasksService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  private global(actor: Actor) {
    const permissions = actor.permissions || [];
    return permissions.includes('organization.manage') || permissions.includes('activities.review') || permissions.includes('reports.manage') || permissions.includes('users.manage');
  }

  private async access(committeeId: string, actor: Actor) {
    if (this.global(actor)) return;
    const member = await this.prisma.committeeMember.findUnique({ where: { committeeId_userId: { committeeId, userId: actor.id } } });
    if (!member) throw new ForbiddenException('Sem permissão para aceder às tarefas desta comissão.');
  }

  async list(committeeId: string, actor: Actor) {
    await this.access(committeeId, actor);
    await this.prisma.committeeTask.updateMany({
      where: { committeeId, dueDate: { lt: new Date() }, status: { in: ['TODO', 'IN_PROGRESS'] } },
      data: { status: 'OVERDUE' },
    });
    return this.prisma.committeeTask.findMany({
      where: { committeeId },
      orderBy: [{ status: 'asc' }, { dueDate: 'asc' }, { createdAt: 'desc' }],
      include: {
        assignee: { select: { id: true, fullName: true } },
        activity: { select: { id: true, title: true } },
      },
    });
  }

  async create(committeeId: string, dto: any, actor: Actor) {
    await this.access(committeeId, actor);
    if (dto.activityId) {
      const activity = await this.prisma.activity.findFirst({ where: { id: dto.activityId, committeeId } });
      if (!activity) throw new BadRequestException('A actividade indicada não pertence à comissão.');
    }
    if (dto.assigneeId) {
      const member = await this.prisma.committeeMember.findUnique({ where: { committeeId_userId: { committeeId, userId: dto.assigneeId } } });
      if (!member) throw new BadRequestException('O responsável deve ser integrante da comissão.');
    }
    const task = await this.prisma.committeeTask.create({
      data: {
        committeeId, activityId: dto.activityId || null, title: dto.title, description: dto.description,
        assigneeId: dto.assigneeId || null, dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        priority: dto.priority || 'NORMAL', status: dto.status || 'TODO', difficulty: dto.difficulty,
        createdById: actor.id,
      },
      include: { assignee: { select: { id: true, fullName: true } }, activity: { select: { id: true, title: true } } },
    });
    await this.audit.log({ actorUserId: actor.id, action: 'COMMITTEE_TASK_CREATED', entityType: 'CommitteeTask', entityId: task.id, metadata: { committeeId } });
    return task;
  }

  async update(id: string, dto: any, actor: Actor) {
    const existing = await this.prisma.committeeTask.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Tarefa não encontrada.');
    await this.access(existing.committeeId, actor);
    if (dto.assigneeId) {
      const member = await this.prisma.committeeMember.findUnique({ where: { committeeId_userId: { committeeId: existing.committeeId, userId: dto.assigneeId } } });
      if (!member) throw new BadRequestException('O responsável deve ser integrante da comissão.');
    }
    const data: any = { ...dto };
    if (dto.dueDate !== undefined) data.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    if (dto.assigneeId === '') data.assigneeId = null;
    const task = await this.prisma.committeeTask.update({ where: { id }, data, include: { assignee: { select: { id: true, fullName: true } }, activity: { select: { id: true, title: true } } } });
    await this.audit.log({ actorUserId: actor.id, action: 'COMMITTEE_TASK_UPDATED', entityType: 'CommitteeTask', entityId: id, metadata: { status: dto.status } });
    return task;
  }
}
