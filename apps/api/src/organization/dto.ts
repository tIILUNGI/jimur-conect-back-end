import { IsBoolean, IsDateString, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateCommitteeDto { @IsString() @MinLength(2) name!: string; @IsOptional() @IsString() description?: string; }
export class UpdateCommitteeDto { @IsOptional() @IsString() @MinLength(2) name?: string; @IsOptional() @IsString() description?: string; @IsOptional() @IsBoolean() isActive?: boolean; }
export class CreateClassDto { @IsString() @MinLength(2) name!: string; @IsOptional() @IsString() description?: string; }
export class UpdateClassDto { @IsOptional() @IsString() @MinLength(2) name?: string; @IsOptional() @IsString() description?: string; }
export class CreateLeadershipDto {
  @IsString() @MinLength(2) userId!: string;
  @IsString() @MinLength(2) title!: string;
  @IsOptional() @IsString() body?: string;
  @IsOptional() @IsString() mandate?: string;
  @IsOptional() @IsDateString() startDate?: string;
  @IsOptional() @IsDateString() endDate?: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsString() notes?: string;
}
export class UpdateLeadershipDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() body?: string;
  @IsOptional() @IsString() mandate?: string;
  @IsOptional() @IsDateString() startDate?: string;
  @IsOptional() @IsDateString() endDate?: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsString() notes?: string;
}

export class AddCommitteeMemberDto {
  @IsString() @MinLength(2) userId!: string;
  @IsString() @MinLength(2) role!: string; // SECRETARIO | VICE_SECRETARIO | COLABORADOR
}
