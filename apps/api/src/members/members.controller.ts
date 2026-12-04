import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { MembersService } from './members.service';
import { CreateMemberDto, ImportMembersDto, UpdateMemberDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('members')
export class MembersController {
  constructor(private svc: MembersService) {}
  @Get() @RequirePermissions(PERMISSIONS.MEMBERS_VIEW) list(@Query('q') q?: string) { return this.svc.list(q); }
  @Get(':id') @RequirePermissions(PERMISSIONS.MEMBERS_VIEW) get(@Param('id') id: string) { return this.svc.get(id); }
  @Post() @RequirePermissions(PERMISSIONS.MEMBERS_MANAGE) create(@Body() dto: CreateMemberDto, @CurrentUser() u: AuthUser) { return this.svc.create(dto, u.id); }
  @Post('import') @RequirePermissions(PERMISSIONS.MEMBERS_MANAGE) import(@Body() dto: ImportMembersDto, @CurrentUser() u: AuthUser) { return this.svc.import(dto.members, u.id); }
  @Patch(':id') @RequirePermissions(PERMISSIONS.MEMBERS_MANAGE) update(@Param('id') id: string, @Body() dto: UpdateMemberDto, @CurrentUser() u: AuthUser) { return this.svc.update(id, dto, u.id); }
  @Delete(':id') @RequirePermissions(PERMISSIONS.MEMBERS_MANAGE) remove(@Param('id') id: string, @CurrentUser() u: AuthUser) { return this.svc.remove(id, u.id); }
}
