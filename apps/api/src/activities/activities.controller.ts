import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { ChangeExecutionStatusDto, ChangeReviewStatusDto, CreateActivityDto, CreateActivityProgramDto, UpdateActivityDto, UpdateActivityProgramDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('activities')
export class ActivitiesController {
  constructor(private svc: ActivitiesService) {}

  @Get() @RequirePermissions(PERMISSIONS.ACTIVITIES_VIEW)
  list(@Query('committeeId') committeeId?: string, @Query('programId') programId?: string, @CurrentUser() u?: AuthUser) { return this.svc.list(committeeId, programId, u); }

  @Get('programs') @RequirePermissions(PERMISSIONS.ACTIVITIES_VIEW)
  listPrograms() { return this.svc.listPrograms(); }

  @Post('programs') @RequirePermissions(PERMISSIONS.ACTIVITIES_REVIEW)
  createProgram(@Body() dto: CreateActivityProgramDto, @CurrentUser() u: AuthUser) { return this.svc.createProgram(dto, u); }

  @Patch('programs/:id') @RequirePermissions(PERMISSIONS.ACTIVITIES_REVIEW)
  updateProgram(@Param('id') id: string, @Body() dto: UpdateActivityProgramDto, @CurrentUser() u: AuthUser) { return this.svc.updateProgram(id, dto, u); }

  @Get('report/by-committee/:committeeId') @RequirePermissions(PERMISSIONS.ACTIVITIES_VIEW)
  report(@Param('committeeId') committeeId: string, @CurrentUser() u?: AuthUser) { return this.svc.reportByCommittee(committeeId, u); }

  @Get(':id') @RequirePermissions(PERMISSIONS.ACTIVITIES_VIEW)
  get(@Param('id') id: string, @CurrentUser() u?: AuthUser) { return this.svc.get(id, u); }

  @Post() @RequirePermissions(PERMISSIONS.ACTIVITIES_MANAGE)
  create(@Body() dto: CreateActivityDto, @CurrentUser() u: AuthUser) { return this.svc.create(dto, u); }

  @Patch(':id') @RequirePermissions(PERMISSIONS.ACTIVITIES_MANAGE)
  update(@Param('id') id: string, @Body() dto: UpdateActivityDto, @CurrentUser() u: AuthUser) { return this.svc.update(id, dto, u); }

  @Post(':id/execution-status') @RequirePermissions(PERMISSIONS.ACTIVITIES_MANAGE)
  changeExecution(@Param('id') id: string, @Body() dto: ChangeExecutionStatusDto, @CurrentUser() u: AuthUser) { return this.svc.changeExecutionStatus(id, dto, u); }

  @Post(':id/review-status') @RequirePermissions(PERMISSIONS.ACTIVITIES_REVIEW)
  changeReview(@Param('id') id: string, @Body() dto: ChangeReviewStatusDto, @CurrentUser() u: AuthUser) { return this.svc.changeReviewStatus(id, dto, u); }
}
