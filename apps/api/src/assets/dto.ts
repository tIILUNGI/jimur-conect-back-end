import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, MinLength } from 'class-validator';
import { AssetStatus } from '@prisma/client';

export class CreateAssetDto {
  @IsOptional() @IsString() code?: string;
  @IsString() @MinLength(2) name!: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsDateString() acquisitionDate?: string;
  @IsOptional() @IsNumber() value?: number;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsEnum(AssetStatus) status?: AssetStatus;
  @IsOptional() @IsString() responsible?: string;
  @IsOptional() @IsString() notes?: string;
}

export class UpdateAssetDto {
  @IsOptional() @IsString() code?: string;
  @IsOptional() @IsString() @MinLength(2) name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsDateString() acquisitionDate?: string;
  @IsOptional() @IsNumber() value?: number;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsEnum(AssetStatus) status?: AssetStatus;
  @IsOptional() @IsString() responsible?: string;
  @IsOptional() @IsString() notes?: string;
}

export class CreateAssetMovementDto {
  @IsString() type!: string;
  @IsOptional() @IsDateString() date?: string;
  @IsOptional() @IsString() details?: string;
}
