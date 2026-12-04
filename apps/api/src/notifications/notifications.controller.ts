import { Controller, Get, Param, Post } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('notifications')
export class NotificationsController {
  constructor(private svc: NotificationsService) {}
  @Get() @RequirePermissions(PERMISSIONS.NOTIFICATIONS_VIEW) list(@CurrentUser() u: AuthUser) { return this.svc.listForUser(u.id); }
  @Post(':id/read') @RequirePermissions(PERMISSIONS.NOTIFICATIONS_VIEW) read(@Param('id') id: string, @CurrentUser() u: AuthUser) { return this.svc.markRead(u.id, id); }
  @Post('read-all') @RequirePermissions(PERMISSIONS.NOTIFICATIONS_VIEW) readAll(@CurrentUser() u: AuthUser) { return this.svc.markAllRead(u.id); }
}
