import { Body, Controller, Get, Param, Post, Res } from '@nestjs/common';
import { Response } from 'express';
import { ReportsService } from './reports.service';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('reports')
export class ReportsController {
  constructor(private svc: ReportsService) {}
  @Get() @RequirePermissions(PERMISSIONS.REPORTS_VIEW) list() { return this.svc.list(); }
  @Get('export/csv') @RequirePermissions(PERMISSIONS.REPORTS_VIEW) async exportCsv(@Res() res: Response) {
    const csv = await this.svc.exportCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="relatorios-jimur.csv"');
    res.send('\uFEFF' + csv);
  }
  @Get(':id') @RequirePermissions(PERMISSIONS.REPORTS_VIEW) get(@Param('id') id: string) { return this.svc.get(id); }
  @Post() @RequirePermissions(PERMISSIONS.REPORTS_MANAGE) create(@Body() dto: any, @CurrentUser() u: AuthUser) { return this.svc.create(dto, u.id); }
}
