import { IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  currentPassword!: string;

  @IsString()
  @MinLength(10, { message: 'A nova palavra-passe deve ter pelo menos 10 caracteres.' })
  newPassword!: string;
}
