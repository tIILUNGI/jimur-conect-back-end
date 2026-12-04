import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { CreateLeadershipDto, UpdateLeadershipDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('leadership')
export class LeadershipController {
  constructor(private svc: OrganizationService) {}
  @Get() @RequirePermissions(PERMISSIONS.ORGANIZATION_VIEW) list() { return this.svc.listLeadership(); }
  @Post() @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE) create(@Body() dto: CreateLeadershipDto, @CurrentUser() u: AuthUser) { return this.svc.createLeadership(dto, u.id); }
  @Patch(':id') @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE) update(@Param('id') id: string, @Body() dto: UpdateLeadershipDto, @CurrentUser() u: AuthUser) { return this.svc.updateLeadership(id, dto, u.id); }
  @Delete(':id') @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE) remove(@Param('id') id: string, @CurrentUser() u: AuthUser) { return this.svc.removeLeadership(id, u.id); }
}
