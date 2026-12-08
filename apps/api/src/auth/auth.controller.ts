import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { PasswordRecoveryConfirmDto, PasswordRecoveryRequestDto } from './dto/password-recovery.dto';
import { Public } from '../common/decorators/public.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';

function cookieOpts() {
  const secure = process.env.NODE_ENV === 'production';
  const sameSite = (process.env.COOKIE_SAME_SITE as 'lax' | 'strict' | 'none' | undefined) ?? 'lax';
  return {
    httpOnly: true,
    secure: sameSite === 'none' ? true : secure,
    sameSite,
    path: '/',
  };
}

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 10 } })
  @Post('login')
  async login(@Body() dto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.validateLogin(dto.email, dto.password, req.ip, req.headers['user-agent']);
    res.cookie('access_token', result.accessToken, { ...cookieOpts(), maxAge: 15 * 60 * 1000 });
    res.cookie('refresh_token', result.refreshToken, { ...cookieOpts(), maxAge: 7 * 24 * 60 * 60 * 1000 });
    return { user: result.user };
  }

  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 30 } })
  @Post('refresh')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.['refresh_token'];
    const result = await this.auth.refresh(token, req.ip, req.headers['user-agent']);
    res.cookie('access_token', result.accessToken, { ...cookieOpts(), maxAge: 15 * 60 * 1000 });
    res.cookie('refresh_token', result.refreshToken, { ...cookieOpts(), maxAge: 7 * 24 * 60 * 60 * 1000 });
    return { ok: true };
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response, @CurrentUser() user: AuthUser) {
    const token = req.cookies?.['refresh_token'];
    await this.auth.logout(token, user?.id, req.ip, req.headers['user-agent']);
    res.clearCookie('access_token', cookieOpts());
    res.clearCookie('refresh_token', cookieOpts());
    return { ok: true };
  }

  @Get('me')
  async me(@CurrentUser() user: AuthUser) {
    return this.auth.getSafeUser(user.id);
  }

  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @Post('password-recovery/request')
  async requestRecovery(@Body() dto: PasswordRecoveryRequestDto, @Req() req: Request) {
    return this.auth.requestPasswordRecovery(dto.email, req.ip, req.headers['user-agent']);
  }

  @Public()
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @Post('password-recovery/confirm')
  async confirmRecovery(@Body() dto: PasswordRecoveryConfirmDto, @Req() req: Request) {
    return this.auth.confirmPasswordRecovery(dto.token, dto.newPassword, req.ip, req.headers['user-agent']);
  }

  @Post('change-password')
  async changePassword(@Body() dto: ChangePasswordDto, @CurrentUser() user: AuthUser, @Req() req: Request) {
    return this.auth.changePassword(user.id, dto.currentPassword, dto.newPassword, req.ip, req.headers['user-agent']);
  }
}
