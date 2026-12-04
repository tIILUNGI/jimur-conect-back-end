import { Body, Controller, Get, Param, Patch, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('users')
@RequirePermissions(PERMISSIONS.USERS_MANAGE)
export class UsersController {
  constructor(private users: UsersService) {}

  @Get()
  list() {
    return this.users.list();
  }

  @Get('meta/roles')
  listRoles() {
    return this.users.listRoles();
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.users.findById(id);
  }

  @Post()
  create(@Body() dto: CreateUserDto, @CurrentUser() actor: AuthUser, @Req() req: Request) {
    return this.users.create(actor.id, dto, req.ip, req.headers['user-agent']);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateUserDto, @CurrentUser() actor: AuthUser, @Req() req: Request) {
    return this.users.update(actor.id, id, dto, req.ip, req.headers['user-agent']);
  }

  @Post(':id/suspend')
  suspend(@Param('id') id: string, @CurrentUser() actor: AuthUser, @Req() req: Request) {
    return this.users.setStatus(actor.id, id, 'SUSPENDED', req.ip, req.headers['user-agent']);
  }

  @Post(':id/activate')
  activate(@Param('id') id: string, @CurrentUser() actor: AuthUser, @Req() req: Request) {
    return this.users.setStatus(actor.id, id, 'ACTIVE', req.ip, req.headers['user-agent']);
  }

  @Post(':id/password-reset/initiate')
  initiatePasswordReset(@Param('id') id: string, @CurrentUser() actor: AuthUser, @Req() req: Request) {
    return this.users.initiatePasswordReset(actor.id, id, req.ip, req.headers['user-agent']);
  }
}
