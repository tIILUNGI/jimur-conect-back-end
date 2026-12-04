import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from '../common/prisma/prisma.module';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { OrganizationModule } from '../organization/organization.module';
import { MembersModule } from '../members/members.module';
import { ActivitiesModule } from '../activities/activities.module';
import { SecretariatModule } from '../secretariat/secretariat.module';
import { FinanceModule } from '../finance/finance.module';
import { QuotasModule } from '../quotas/quotas.module';
import { AssetsModule } from '../assets/assets.module';
import { ReportsModule } from '../reports/reports.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { StatisticsModule } from '../statistics/statistics.module';
import { DashboardModule } from '../dashboard/dashboard.module';
import { UploadsModule } from '../uploads/uploads.module';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { Controller, Get } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';

@Controller('health')
class HealthController {
  @Public()
  @Get()
  check() {
    return { status: 'ok', service: 'jimur-conect-api', timestamp: new Date().toISOString() };
  }
}

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [{ name: 'default', ttl: 60_000, limit: 120 }],
    }),
    PrismaModule, AuditModule, AuthModule, UsersModule, OrganizationModule,
    MembersModule, ActivitiesModule, SecretariatModule, FinanceModule,
    QuotasModule,
    AssetsModule, ReportsModule, NotificationsModule, StatisticsModule, DashboardModule, UploadsModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
})
export class AppModule {}
