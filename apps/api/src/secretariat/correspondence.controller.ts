import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { SecretariatService } from './secretariat.service';
import { CreateCorrespondenceDto, UpdateCorrespondenceDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('correspondence')
export class CorrespondenceController {
  constructor(private svc: SecretariatService) {}
  @Get() @RequirePermissions(PERMISSIONS.SECRETARIAT_VIEW) list() { return this.svc.listCorrespondence(); }
  @Post() @RequirePermissions(PERMISSIONS.SECRETARIAT_MANAGE) create(@Body() dto: CreateCorrespondenceDto, @CurrentUser() u: AuthUser) { return this.svc.createCorrespondence(dto, u.id); }
  @Patch(':id') @RequirePermissions(PERMISSIONS.SECRETARIAT_MANAGE) update(@Param('id') id: string, @Body() dto: UpdateCorrespondenceDto, @CurrentUser() u: AuthUser) { return this.svc.updateCorrespondence(id, dto, u.id); }
}
