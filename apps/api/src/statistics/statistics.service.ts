import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class StatisticsService {
  constructor(private prisma: PrismaService) {}

  async overview() {
    const [membersTotal, membersActive, activitiesTotal, activitiesPending, activitiesRealized, activitiesNotRealized] = await Promise.all([
      this.prisma.member.count(),
      this.prisma.member.count({ where: { status: 'ACTIVE' } }),
      this.prisma.activity.count(),
      this.prisma.activity.count({ where: { executionStatus: 'PENDING' } }),
      this.prisma.activity.count({ where: { executionStatus: 'REALIZED' } }),
      this.prisma.activity.count({ where: { executionStatus: 'NOT_REALIZED' } }),
    ]);

    return {
      members: { total: membersTotal, active: membersActive },
      activities: { total: activitiesTotal, pending: activitiesPending, realized: activitiesRealized, notRealized: activitiesNotRealized },
      meo: {
        status: 'PENDING_VALIDATION',
        message: 'Campos, fórmulas e classificações do M.E.O. devem seguir o Manual de Estatística DDJL 2022. Não foram inventadas fórmulas.',
      },
    };
  }
}
