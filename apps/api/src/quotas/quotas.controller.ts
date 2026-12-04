import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { QuotasService } from './quotas.service';
import { PayQuotaDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('quotas')
export class QuotasController {
  constructor(private svc: QuotasService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.FINANCE_VIEW)
  list(@Query('year') year?: string) {
    const parsed = Number(year);
    const safeYear = Number.isInteger(parsed) && parsed >= 2000 && parsed <= 2100 ? parsed : new Date().getFullYear();
    return this.svc.list(safeYear);
  }

  @Post(':memberId/pay')
  @RequirePermissions(PERMISSIONS.FINANCE_MANAGE)
  pay(@Param('memberId') memberId: string, @Body() dto: PayQuotaDto, @CurrentUser() u: AuthUser) {
    return this.svc.pay(memberId, dto.year, u.id);
  }

  @Delete(':memberId/:year')
  @RequirePermissions(PERMISSIONS.FINANCE_MANAGE)
  undo(@Param('memberId') memberId: string, @Param('year') year: string, @CurrentUser() u: AuthUser) {
    return this.svc.undo(memberId, Number(year), u.id);
  }
}
