import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { SecretariatService } from './secretariat.service';
import { CreateAttendanceDto, CreateMeetingDto, UpdateMeetingDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('meetings')
export class MeetingsController {
  constructor(private svc: SecretariatService) {}
  @Get() @RequirePermissions(PERMISSIONS.SECRETARIAT_VIEW) list() { return this.svc.listMeetings(); }
  @Get(':id') @RequirePermissions(PERMISSIONS.SECRETARIAT_VIEW) get(@Param('id') id: string) { return this.svc.getMeeting(id); }
  @Post() @RequirePermissions(PERMISSIONS.SECRETARIAT_MANAGE) create(@Body() dto: CreateMeetingDto, @CurrentUser() u: AuthUser) { return this.svc.createMeeting(dto, u.id); }
  @Patch(':id') @RequirePermissions(PERMISSIONS.SECRETARIAT_MANAGE) update(@Param('id') id: string, @Body() dto: UpdateMeetingDto, @CurrentUser() u: AuthUser) { return this.svc.updateMeeting(id, dto, u.id); }
  @Post(':id/attendance') @RequirePermissions(PERMISSIONS.SECRETARIAT_MANAGE) addAttendance(@Param('id') id: string, @Body() dto: CreateAttendanceDto) { return this.svc.addAttendance(id, dto); }
}
