import { IsEmail, IsString, MinLength } from 'class-validator';

export class PasswordRecoveryRequestDto {
  @IsEmail({}, { message: 'Email inválido.' })
  email!: string;
}

export class PasswordRecoveryConfirmDto {
  @IsString()
  token!: string;

  @IsString()
  @MinLength(10, { message: 'A palavra-passe deve ter pelo menos 10 caracteres.' })
  newPassword!: string;
}
