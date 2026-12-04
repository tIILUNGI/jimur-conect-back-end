import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { CreateClassDto, UpdateClassDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('classes')
export class ClassesController {
  constructor(private svc: OrganizationService) {}
  @Get() @RequirePermissions(PERMISSIONS.ORGANIZATION_VIEW) list() { return this.svc.listClasses(); }
  @Post() @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE) create(@Body() dto: CreateClassDto, @CurrentUser() u: AuthUser) { return this.svc.createClass(dto, u.id); }
  @Patch(':id') @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE) update(@Param('id') id: string, @Body() dto: UpdateClassDto, @CurrentUser() u: AuthUser) { return this.svc.updateClass(id, dto, u.id); }
  @Delete(':id') @RequirePermissions(PERMISSIONS.ORGANIZATION_MANAGE) remove(@Param('id') id: string, @CurrentUser() u: AuthUser) { return this.svc.removeClass(id, u.id); }
}
