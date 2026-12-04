import { Controller, Get } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';

@Controller('dashboard')
export class DashboardController {
  constructor(private svc: DashboardService) {}
  @Get('summary') summary(@CurrentUser() u: AuthUser) { return this.svc.summary(u); }
}
