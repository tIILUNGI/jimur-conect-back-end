import { Controller, Get, Query } from '@nestjs/common';
import { AuditService } from './audit.service';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('audit')
export class AuditController {
  constructor(private audit: AuditService) {}

  @Get()
  @RequirePermissions(PERMISSIONS.AUDIT_VIEW)
  list(@Query('limit') limit?: string) {
    const n = limit ? Number(limit) : 50;
    return this.audit.list(Number.isFinite(n) ? n : 50);
  }
}
