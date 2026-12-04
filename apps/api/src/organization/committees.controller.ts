import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { AddCommitteeMemberDto, CreateCommitteeDto, UpdateCommitteeDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('committees')
export class CommitteesController {
  constructor(private svc: OrganizationService) {}

  @Get() @RequirePermissions(PERMISSIONS.ORGANIZATION_VIEW)
  list(@CurrentUser() u: AuthUser) { return this.svc.listCommittees(u); }

  @Get('mine') @RequirePermissions(PERMISSIONS.ORGANIZATION_VIEW)
  mine(@CurrentUser() u: AuthUser) { return this.svc.listMyCommittees(u.id); }

  @Get(':id') @RequirePermissions(PERMISSIONS.ORGANIZATION_VIEW)
  get(@Param('id') id: string, @CurrentUser() u: AuthUser) { return this.svc.getCommittee(id, u); }

  @Get(':id/workspace') @RequirePermissions(PERMISSIONS.ORGANIZATION_VIEW)
  workspace(@Param('id') id: string, @CurrentUser() u: AuthUser) { return this.svc.getCommitteeWorkspace(id, u); }

  @Post() @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE)
  create(@Body() dto: CreateCommitteeDto, @CurrentUser() u: AuthUser) { return this.svc.createCommittee(dto, u.id); }

  @Patch(':id') @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE)
  update(@Param('id') id: string, @Body() dto: UpdateCommitteeDto, @CurrentUser() u: AuthUser) { return this.svc.updateCommittee(id, dto, u.id); }

  @Delete(':id') @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE)
  remove(@Param('id') id: string, @CurrentUser() u: AuthUser) { return this.svc.removeCommittee(id, u.id); }

  @Post(':id/members') @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE)
  addMember(@Param('id') id: string, @Body() dto: AddCommitteeMemberDto, @CurrentUser() u: AuthUser) { return this.svc.addCommitteeMember(id, dto, u.id); }

  @Delete(':id/members/:memberId') @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE)
  removeMember(@Param('id') id: string, @Param('memberId') memberId: string, @CurrentUser() u: AuthUser) { return this.svc.removeCommitteeMember(id, memberId, u.id); }

  @Post(':id/reports') @RequirePermissions(PERMISSIONS.REPORTS_VIEW)
  submitReport(@Param('id') id: string, @Body() dto: any, @CurrentUser() u: AuthUser) { return this.svc.createCommitteeReport(id, dto, u); }
}
