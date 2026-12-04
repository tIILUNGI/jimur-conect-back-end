import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'crypto';
import * as argon2 from 'argon2';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

const ACCESS_TTL = process.env.JWT_ACCESS_TTL || '15m';
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const RESET_TTL_MS = 30 * 60 * 1000; // 30 min

function sha256(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

function parseDurationMs(value: string, fallback: number) {
  const m = /^(\d+)([smhd])$/.exec(value);
  if (!m) return fallback;
  const n = Number(m[1]);
  const unit = m[2];
  const mult = unit === 's' ? 1000 : unit === 'm' ? 60000 : unit === 'h' ? 3600000 : 86400000;
  return n * mult;
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private audit: AuditService,
  ) {}

  private accessSecret() {
    return process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-me';
  }
  private refreshSecret() {
    return process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret-change-me';
  }

  async validateLogin(email: string, password: string, ip?: string, ua?: string) {
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!user) {
      await this.audit.log({ action: 'AUTH_LOGIN_FAILED', entityType: 'User', outcome: 'FAILURE', ipAddress: ip, userAgent: ua, metadata: { reason: 'not_found' } });
      throw new UnauthorizedException('Credenciais inválidas.');
    }
    if (user.status === 'SUSPENDED') {
      await this.audit.log({ actorUserId: user.id, action: 'AUTH_LOGIN_FAILED', entityType: 'User', entityId: user.id, outcome: 'FAILURE', ipAddress: ip, userAgent: ua, metadata: { reason: 'suspended' } });
      throw new UnauthorizedException('Conta suspensa. Contacte a administração.');
    }
    const ok = await argon2.verify(user.passwordHash, password);
    if (!ok) {
      await this.audit.log({ actorUserId: user.id, action: 'AUTH_LOGIN_FAILED', entityType: 'User', entityId: user.id, outcome: 'FAILURE', ipAddress: ip, userAgent: ua, metadata: { reason: 'bad_password' } });
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const tokens = await this.issueTokens(user.id, ip, ua);
    await this.audit.log({ actorUserId: user.id, action: 'AUTH_LOGIN_SUCCESS', entityType: 'User', entityId: user.id, outcome: 'SUCCESS', ipAddress: ip, userAgent: ua });
    return { user: await this.getSafeUser(user.id), ...tokens };
  }

  async issueTokens(userId: string, ip?: string, ua?: string) {
    const accessToken = await this.jwt.signAsync(
      { sub: userId },
      { secret: this.accessSecret(), expiresIn: ACCESS_TTL },
    );
    const refreshToken = randomBytes(48).toString('hex');
    const refreshTokenHash = sha256(refreshToken);
    const expiresAt = new Date(Date.now() + REFRESH_TTL_MS);
    await this.prisma.session.create({
      data: { userId, refreshTokenHash, expiresAt, ipAddress: ip, userAgent: ua },
    });
    return { accessToken, refreshToken };
  }

  async refresh(refreshToken: string, ip?: string, ua?: string) {
    if (!refreshToken) throw new UnauthorizedException('Sessão inválida.');
    const hash = sha256(refreshToken);
    const session = await this.prisma.session.findUnique({ where: { refreshTokenHash: hash }, include: { user: true } });
    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      throw new UnauthorizedException('Sessão inválida.');
    }
    if (session.user.status === 'SUSPENDED') {
      throw new UnauthorizedException('Conta suspensa.');
    }

    const newRefresh = randomBytes(48).toString('hex');
    const newHash = sha256(newRefresh);
    const newSession = await this.prisma.session.create({
      data: {
        userId: session.userId,
        refreshTokenHash: newHash,
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
        ipAddress: ip,
        userAgent: ua,
      },
    });
    await this.prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date(), replacedBySessionId: newSession.id },
    });
    const accessToken = await this.jwt.signAsync({ sub: session.userId }, { secret: this.accessSecret(), expiresIn: ACCESS_TTL });
    return { accessToken, refreshToken: newRefresh };
  }

  async logout(refreshToken: string | undefined, actorUserId?: string, ip?: string, ua?: string) {
    if (refreshToken) {
      const hash = sha256(refreshToken);
      const session = await this.prisma.session.findUnique({ where: { refreshTokenHash: hash } });
      if (session && !session.revokedAt) {
        await this.prisma.session.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
      }
    }
    await this.audit.log({ actorUserId, action: 'AUTH_LOGOUT', entityType: 'User', entityId: actorUserId, outcome: 'SUCCESS', ipAddress: ip, userAgent: ua });
  }

  async getSafeUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } },
    });
    if (!user) throw new UnauthorizedException('Utilizador não encontrado.');
    const roles = user.roles.map((ur) => ({ code: ur.role.code, name: ur.role.name }));
    const permissions = Array.from(new Set(user.roles.flatMap((ur) => ur.role.permissions.map((rp) => rp.permission.code))));
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      username: user.username,
      phone: user.phone,
      status: user.status,
      mustChangePassword: user.mustChangePassword,
      lastLoginAt: user.lastLoginAt,
      roles,
      permissions,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async requestPasswordRecovery(email: string, ip?: string, ua?: string) {
    // Neutral response always
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (user) {
      const rawToken = randomBytes(32).toString('hex');
      const tokenHash = sha256(rawToken);
      await this.prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + RESET_TTL_MS),
        },
      });
      await this.audit.log({ actorUserId: user.id, targetUserId: user.id, action: 'AUTH_PASSWORD_RECOVERY_REQUESTED', entityType: 'User', entityId: user.id, outcome: 'SUCCESS', ipAddress: ip, userAgent: ua });
      // DEV ONLY: return token in non-production? Better log to server console in dev. Never expose in API response in prod.
      if (process.env.NODE_ENV !== 'production') {
        // eslint-disable-next-line no-console
        console.log(`[DEV] Password recovery token for ${user.email}: ${rawToken}`);
      }
    }
    return { message: 'Se a conta existir, receberá instruções para recuperação da palavra-passe.' };
  }

  async confirmPasswordRecovery(token: string, newPassword: string, ip?: string, ua?: string) {
    const tokenHash = sha256(token);
    const record = await this.prisma.passwordResetToken.findUnique({ where: { tokenHash }, include: { user: true } });
    if (!record || record.usedAt || record.invalidatedAt || record.expiresAt < new Date()) {
      throw new BadRequestException('Token de recuperação inválido ou expirado.');
    }
    const passwordHash = await argon2.hash(newPassword, { type: argon2.argon2id });
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: record.userId }, data: { passwordHash, mustChangePassword: false, status: 'ACTIVE' } }),
      this.prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
      this.prisma.passwordResetToken.updateMany({ where: { userId: record.userId, usedAt: null, invalidatedAt: null, id: { not: record.id } }, data: { invalidatedAt: new Date() } }),
      this.prisma.session.updateMany({ where: { userId: record.userId, revokedAt: null }, data: { revokedAt: new Date() } }),
    ]);
    await this.audit.log({ actorUserId: record.userId, targetUserId: record.userId, action: 'AUTH_PASSWORD_RECOVERY_CONFIRMED', entityType: 'User', entityId: record.userId, outcome: 'SUCCESS', ipAddress: ip, userAgent: ua });
    return { message: 'Palavra-passe actualizada com sucesso.' };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string, ip?: string, ua?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Utilizador não encontrado.');
    const ok = await argon2.verify(user.passwordHash, currentPassword);
    if (!ok) throw new BadRequestException('Palavra-passe actual incorrecta.');
    const passwordHash = await argon2.hash(newPassword, { type: argon2.argon2id });
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash, mustChangePassword: false, status: 'ACTIVE' } });
    await this.audit.log({ actorUserId: userId, targetUserId: userId, action: 'AUTH_PASSWORD_CHANGED', entityType: 'User', entityId: userId, outcome: 'SUCCESS', ipAddress: ip, userAgent: ua });
    return { message: 'Palavra-passe alterada com sucesso.' };
  }
}
