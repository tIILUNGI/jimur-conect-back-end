import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

type Actor = { id: string; permissions?: string[] };

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  private has(u: Actor | undefined, p: string) { return !!u?.permissions?.includes(p); }
  private isGlobal(u: Actor | undefined) {
    const p = u?.permissions || [];
    return p.includes('users.manage') || p.includes('organization.manage') || p.includes('activities.review') || p.includes('reports.manage');
  }

  async summary(u?: Actor) {
    const perms = u?.permissions || [];
    const canMembers = this.has(u, 'members.view');
    const canOrg = this.has(u, 'organization.view');
    const canAct = this.has(u, 'activities.view');
    const canSec = this.has(u, 'secretariat.view');
    const canNotif = this.has(u, 'notifications.view');

    let scopedCommitteeIds: string[] | null = null;
    if (canAct && !this.isGlobal(u)) {
      const rows = await this.prisma.committeeMember.findMany({ where: { userId: u?.id }, select: { committeeId: true } });
      scopedCommitteeIds = rows.map(r => r.committeeId);
    }
    const actWhere: any = scopedCommitteeIds ? { committeeId: { in: scopedCommitteeIds.length ? scopedCommitteeIds : ['__none__'] } } : {};

    const [members, activeMembers, committees, activitiesPending, activitiesRealized, activitiesNotRealized, meetings, notifications] = await Promise.all([
      canMembers ? this.prisma.member.count() : Promise.resolve(null),
      canMembers ? this.prisma.member.count({ where: { status: 'ACTIVE' } }) : Promise.resolve(null),
      canOrg ? (scopedCommitteeIds ? Promise.resolve(scopedCommitteeIds.length) : this.prisma.committee.count()) : Promise.resolve(null),
      canAct ? this.prisma.activity.count({ where: { ...actWhere, executionStatus: 'PENDING' } }) : Promise.resolve(null),
      canAct ? this.prisma.activity.count({ where: { ...actWhere, executionStatus: 'REALIZED' } }) : Promise.resolve(null),
      canAct ? this.prisma.activity.count({ where: { ...actWhere, executionStatus: 'NOT_REALIZED' } }) : Promise.resolve(null),
      canSec ? this.prisma.meeting.count({ where: { status: 'SCHEDULED' } }) : Promise.resolve(null),
      canNotif ? this.prisma.notification.count({ where: { status: 'UNREAD', ...(u?.id ? { userId: u.id } : {}) } }) : Promise.resolve(null),
    ]);

    return { members, activeMembers, committees, activitiesPending, activitiesRealized, activitiesNotRealized, meetings, notifications };
  }
}
