import { IsDateString, IsEnum, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { FinancialType } from '@prisma/client';

export class CreateBudgetDto { @IsNumber() year!: number; @IsOptional() @IsString() period?: string; @IsOptional() @IsString() notes?: string; }
export class CreateBudgetItemDto { @IsString() rubric!: string; @IsEnum(FinancialType) type!: FinancialType; @IsNumber() @Min(0) plannedAmount!: number; @IsOptional() @IsString() notes?: string; }
export class CreateTransactionDto {
  @IsEnum(FinancialType) type!: FinancialType;
  @IsString() @MinLength(2) description!: string;
  @IsNumber() @Min(0) amount!: number;
  @IsDateString() date!: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() sourceOrPayee?: string;
  @IsOptional() @IsString() purpose?: string;
  @IsOptional() @IsString() receiptPath?: string;
}
export class UpdateTransactionDto { @IsOptional() @IsString() description?: string; @IsOptional() @IsNumber() @Min(0) amount?: number; @IsOptional() @IsDateString() date?: string; @IsOptional() @IsString() category?: string; @IsOptional() @IsString() sourceOrPayee?: string; @IsOptional() @IsString() purpose?: string; @IsOptional() @IsString() receiptPath?: string; }
