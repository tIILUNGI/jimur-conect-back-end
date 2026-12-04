import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';
import { ActivityType, ActivityExecutionStatus, ActivityReviewStatus, ActivityProgramType, ActivityProgramStatus } from '@prisma/client';

export class CreateActivityDto {
  @IsString() committeeId!: string;
  @IsOptional() @IsString() programId?: string;
  @IsString() @MinLength(2) title!: string;
  @IsEnum(ActivityType) type!: ActivityType;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() objective?: string;
  @IsOptional() @IsString() target?: string;
  @IsOptional() @IsDateString() plannedDate?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() theme?: string;
  @IsOptional() @IsString() preacher?: string;
  @IsOptional() @IsString() responsible?: string;
  @IsOptional() @IsString() observations?: string;
}

export class UpdateActivityDto {
  @IsOptional() @IsString() programId?: string;
  @IsOptional() @IsString() @MinLength(2) title?: string;
  @IsOptional() @IsEnum(ActivityType) type?: ActivityType;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() objective?: string;
  @IsOptional() @IsString() target?: string;
  @IsOptional() @IsDateString() plannedDate?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() theme?: string;
  @IsOptional() @IsString() preacher?: string;
  @IsOptional() @IsString() responsible?: string;
  @IsOptional() @IsString() observations?: string;
}

export class ChangeExecutionStatusDto {
  @IsEnum(ActivityExecutionStatus) status!: ActivityExecutionStatus;
  @IsOptional() @IsDateString() effectiveDate?: string;
  @IsOptional() @IsString() resultSummary?: string;
  @IsOptional() @IsInt() @Min(0) @Max(100) objectiveCompletion?: number;
  @IsOptional() @IsString() nonRealizationReason?: string;
}

export class ChangeReviewStatusDto {
  @IsEnum(ActivityReviewStatus) reviewStatus!: ActivityReviewStatus;
  @IsOptional() @IsString() reason?: string;
}

export class CreateActivityProgramDto {
  @IsString() @MinLength(2) title!: string;
  @IsEnum(ActivityProgramType) type!: ActivityProgramType;
  @IsInt() @Min(2000) @Max(2100) year!: number;
  @IsOptional() @IsInt() @Min(1) @Max(2) semester?: number;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsEnum(ActivityProgramStatus) status?: ActivityProgramStatus;
}

export class UpdateActivityProgramDto {
  @IsOptional() @IsString() @MinLength(2) title?: string;
  @IsOptional() @IsEnum(ActivityProgramType) type?: ActivityProgramType;
  @IsOptional() @IsInt() @Min(2000) @Max(2100) year?: number;
  @IsOptional() @IsInt() @Min(1) @Max(2) semester?: number;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsEnum(ActivityProgramStatus) status?: ActivityProgramStatus;
}
