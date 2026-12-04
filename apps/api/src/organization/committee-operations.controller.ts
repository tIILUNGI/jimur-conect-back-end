import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CommitteeOperationsService } from './committee-operations.service';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('committees')
export class CommitteeOperationsController {
  constructor(private service: CommitteeOperationsService) {}

  @Get(':id/operations')
  @RequirePermissions(PERMISSIONS.ORGANIZATION_VIEW)
  overview(@Param('id') id: string, @CurrentUser() user: AuthUser) { return this.service.overview(id, user); }

  @Post(':id/meetings')
  @RequirePermissions(PERMISSIONS.ACTIVITIES_MANAGE)
  meeting(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: AuthUser) { return this.service.meeting(id, dto, user); }

  @Patch('meetings/:meetingId')
  @RequirePermissions(PERMISSIONS.ACTIVITIES_MANAGE)
  updateMeeting(@Param('meetingId') id: string, @Body() dto: any, @CurrentUser() user: AuthUser) { return this.service.updateMeeting(id, dto, user); }

  @Post(':id/resource-requests')
  @RequirePermissions(PERMISSIONS.ACTIVITIES_MANAGE)
  requestResource(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: AuthUser) { return this.service.requestResource(id, dto, user); }

  @Patch('resource-requests/:requestId')
  @RequirePermissions(PERMISSIONS.ACTIVITIES_MANAGE)
  updateResource(@Param('requestId') id: string, @Body() dto: any, @CurrentUser() user: AuthUser) { return this.service.updateResource(id, dto, user); }

  @Post(':id/documents')
  @RequirePermissions(PERMISSIONS.ACTIVITIES_MANAGE)
  document(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: AuthUser) { return this.service.document(id, dto, user); }

  @Post(':id/messages')
  @RequirePermissions(PERMISSIONS.ACTIVITIES_MANAGE)
  message(@Param('id') id: string, @Body() dto: any, @CurrentUser() user: AuthUser) { return this.service.message(id, dto, user); }
}
