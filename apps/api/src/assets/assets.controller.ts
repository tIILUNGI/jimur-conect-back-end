import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { AssetsService } from './assets.service';
import { CreateAssetDto, CreateAssetMovementDto, UpdateAssetDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('assets')
export class AssetsController {
  constructor(private svc: AssetsService) {}
  @Get() @RequirePermissions(PERMISSIONS.ASSETS_VIEW) list() { return this.svc.list(); }
  @Post() @RequirePermissions(PERMISSIONS.ASSETS_MANAGE) create(@Body() dto: CreateAssetDto, @CurrentUser() u: AuthUser) { return this.svc.create(dto, u.id); }
  @Patch(':id') @RequirePermissions(PERMISSIONS.ASSETS_MANAGE) update(@Param('id') id: string, @Body() dto: UpdateAssetDto, @CurrentUser() u: AuthUser) { return this.svc.update(id, dto, u.id); }
  @Post(':id/movements') @RequirePermissions(PERMISSIONS.ASSETS_MANAGE) addMovement(@Param('id') id: string, @Body() dto: CreateAssetMovementDto, @CurrentUser() u: AuthUser) { return this.svc.addMovement(id, dto, u.id); }
}
