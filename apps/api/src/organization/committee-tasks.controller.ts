import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CommitteeTasksService } from './committee-tasks.service';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('committees')
export class CommitteeTasksController {
  constructor(private service: CommitteeTasksService) {}

  @Get(':id/tasks')
  @RequirePermissions(PERMISSIONS.ORGANIZATION_VIEW)
  list(@Param('id') id: string, @CurrentUser() user: AuthUser) { return this.service.list(id, user); }

  @Post(':id/tasks')
  @RequirePermissions(PERMISSIONS.ACTIVITIES_MANAGE)
  create(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: AuthUser) { return this.service.create(id, dto, user); }

  @Patch('tasks/:taskId')
  @RequirePermissions(PERMISSIONS.ACTIVITIES_MANAGE)
  update(@Param('taskId') id: string, @Body() dto: any, @CurrentUser() user: AuthUser) { return this.service.update(id, dto, user); }
}
