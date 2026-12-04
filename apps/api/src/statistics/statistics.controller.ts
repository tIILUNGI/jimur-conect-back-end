import { Controller, Get } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('statistics')
export class StatisticsController {
  constructor(private svc: StatisticsService) {}
  @Get('overview') @RequirePermissions(PERMISSIONS.STATISTICS_VIEW) overview() { return this.svc.overview(); }
}
