import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min, ValidateIf } from 'class-validator';
import { ActivityStatus } from './activity-status';

export class UpdateActivityStatusDto {
  @IsEnum(ActivityStatus) status!: ActivityStatus;
  @IsOptional() @IsString() resultSummary?: string;
  @ValidateIf(o => o.status === ActivityStatus.NOT_REALIZED)
  @IsString() @IsNotEmpty({ message: 'A justificação é obrigatória para actividades não realizadas.' })
  justification?: string;
  @ValidateIf(o => o.status === ActivityStatus.REALIZED)
  @IsNumber() @Min(0) @Max(100)
  objectiveCompletion?: number;
  @IsOptional() @IsDateString() effectiveDate?: string;
}
