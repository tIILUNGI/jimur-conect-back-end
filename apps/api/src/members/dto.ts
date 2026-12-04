import { IsArray, IsDateString, IsEmail, IsOptional, IsString, MinLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateMemberDto {
  @IsOptional() @IsString() memberNumber?: string;
  @IsOptional() @IsString() classGroupId?: string;
  @IsString() @MinLength(2) fullName!: string;
  @IsOptional() @IsString() parentage?: string;
  @IsOptional() @IsDateString() birthDate?: string;
  @IsOptional() @IsString() naturalness?: string;
  @IsOptional() @IsString() municipality?: string;
  @IsOptional() @IsString() province?: string;
  @IsOptional() @IsString() nationality?: string;
  @IsOptional() @IsString() maritalStatus?: string;
  @IsOptional() @IsString() sex?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() alternatePhone?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() memberCategory?: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsString() baptismInfo?: string;
  @IsOptional() @IsDateString() baptismDate?: string;
  @IsOptional() @IsDateString() admissionDate?: string;
  @IsOptional() @IsString() admissionMode?: string;
  @IsOptional() @IsString() occurrences?: string;
  @IsOptional() @IsString() transfers?: string;
  @IsOptional() @IsString() absences?: string;
  @IsOptional() @IsString() previousRoles?: string;
  @IsOptional() @IsString() educationLevel?: string;
  @IsOptional() @IsString() course?: string;
  @IsOptional() @IsString() occupation?: string;
  @IsOptional() @IsString() profession?: string;
  @IsOptional() @IsString() guardianName?: string;
  @IsOptional() @IsString() guardianContact?: string;
  @IsOptional() @IsString() absenceReason?: string;
  @IsOptional() @IsString() notes?: string;
}
export class UpdateMemberDto extends CreateMemberDto {}
export class ImportMembersDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMemberDto)
  members!: CreateMemberDto[];
}
