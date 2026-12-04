import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { SecretariatService } from './secretariat.service';
import { CreateMinutesDto, UpdateMinutesDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('minutes')
export class MinutesController {
  constructor(private svc: SecretariatService) {}
  @Get() @RequirePermissions(PERMISSIONS.SECRETARIAT_VIEW) list() { return this.svc.listMinutes(); }
  @Post() @RequirePermissions(PERMISSIONS.SECRETARIAT_MANAGE) create(@Body() dto: CreateMinutesDto, @CurrentUser() u: AuthUser) { return this.svc.createMinutes(dto, u.id); }
  @Patch(':id') @RequirePermissions(PERMISSIONS.SECRETARIAT_MANAGE) update(@Param('id') id: string, @Body() dto: UpdateMinutesDto, @CurrentUser() u: AuthUser) { return this.svc.updateMinutes(id, dto, u.id); }
}
