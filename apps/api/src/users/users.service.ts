import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import * as argon2 from 'argon2';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { ROLE_CODES } from '../rbac/permissions.constants';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

const ADMIN_ROLE_CODES = [ROLE_CODES.DIRECTOR, ROLE_CODES.SECRETARIO_EXECUTIVO] as const;

function sha256(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

function generateStrongPassword() {
  return randomBytes(18).toString('base64url');
}

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  private sanitizeUser(user: any) {
    const { passwordHash, ...rest } = user;
    const roles = user.roles?.map((ur: any) => ({ code: ur.role.code, name: ur.role.name })) ?? [];
    return { ...rest, roles };
  }

  async list() {
    const users = await this.prisma.user.findMany({
      include: { roles: { include: { role: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return users.map((u) => this.sanitizeUser(u));
  }

  async listRoles() {
    return this.prisma.role.findMany({ orderBy: { name: 'asc' }, select: { id: true, code: true, name: true, description: true } });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { roles: { include: { role: true } } },
    });
    if (!user) throw new NotFoundException('Utilizador não encontrado.');
    return this.sanitizeUser(user);
  }

  private async resolveRoles(roleCodes: string[]) {
    const unique = Array.from(new Set(roleCodes));
    const roles = await this.prisma.role.findMany({ where: { code: { in: unique } } });
    if (roles.length !== unique.length) {
      throw new BadRequestException('Um ou mais perfis são inválidos.');
    }
    return roles;
  }

  async create(actorUserId: string, dto: CreateUserDto, ip?: string, ua?: string) {
    const roles = await this.resolveRoles(dto.roleCodes);
    const tempPassword = dto.temporaryPassword || generateStrongPassword();
    const passwordHash = await argon2.hash(tempPassword, { type: argon2.argon2id });

    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName.trim(),
        email: dto.email.toLowerCase().trim(),
        username: dto.username?.trim() || null,
        phone: dto.phone?.trim() || null,
        passwordHash,
        status: 'PENDING_PASSWORD_CHANGE',
        mustChangePassword: true,
        roles: { create: roles.map((r) => ({ roleId: r.id, assignedBy: actorUserId })) },
      },
      include: { roles: { include: { role: true } } },
    });

    await this.audit.log({
      actorUserId,
      targetUserId: user.id,
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: user.id,
      outcome: 'SUCCESS',
      metadata: { email: user.email, roles: roles.map((r) => r.code) },
      ipAddress: ip,
      userAgent: ua,
    });

    return {
      user: this.sanitizeUser(user),
      temporaryPassword: dto.temporaryPassword ? undefined : tempPassword,
    };
  }

  async update(actorUserId: string, id: string, dto: UpdateUserDto, ip?: string, ua?: string) {
    const existing = await this.prisma.user.findUnique({ where: { id }, include: { roles: { include: { role: true } } } });
    if (!existing) throw new NotFoundException('Utilizador não encontrado.');

    const data: any = {};
    if (dto.fullName !== undefined) data.fullName = dto.fullName.trim();
    if (dto.email !== undefined) data.email = dto.email.toLowerCase().trim();
    if (dto.username !== undefined) data.username = dto.username?.trim() || null;
    if (dto.phone !== undefined) data.phone = dto.phone?.trim() || null;

    const roleCodes = dto.roleCodes;
    const updated = await this.prisma.$transaction(async (tx) => {
      if (roleCodes) {
        const roles = await tx.role.findMany({ where: { code: { in: Array.from(new Set(roleCodes)) } } });
        if (roles.length !== new Set(roleCodes).size) throw new BadRequestException('Um ou mais perfis são inválidos.');
        await tx.userRole.deleteMany({ where: { userId: id } });
        await tx.userRole.createMany({ data: roles.map((r) => ({ userId: id, roleId: r.id, assignedBy: actorUserId })) });
      }
      return tx.user.update({ where: { id }, data, include: { roles: { include: { role: true } } } });
    });

    await this.audit.log({
      actorUserId, targetUserId: id, action: 'USER_UPDATED', entityType: 'User', entityId: id,
      outcome: 'SUCCESS', metadata: { changed: Object.keys(dto) }, ipAddress: ip, userAgent: ua,
    });

    return this.sanitizeUser(updated);
  }

  async setStatus(actorUserId: string, id: string, status: 'ACTIVE' | 'SUSPENDED', ip?: string, ua?: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Utilizador não encontrado.');
    if (actorUserId === id && status === 'SUSPENDED') {
      throw new BadRequestException('Não pode suspender a própria conta.');
    }
    const updated = await this.prisma.user.update({
      where: { id },
      data: { status },
      include: { roles: { include: { role: true } } },
    });
    await this.audit.log({
      actorUserId, targetUserId: id,
      action: status === 'SUSPENDED' ? 'USER_SUSPENDED' : 'USER_REACTIVATED',
      entityType: 'User', entityId: id, outcome: 'SUCCESS', ipAddress: ip, userAgent: ua,
    });
    // Revoke sessions on suspend
    if (status === 'SUSPENDED') {
      await this.prisma.session.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } });
    }
    return this.sanitizeUser(updated);
  }

  async initiatePasswordReset(actorUserId: string, id: string, ip?: string, ua?: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Utilizador não encontrado.');
    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = sha256(rawToken);
    await this.prisma.passwordResetToken.create({
      data: {
        userId: id,
        requestedById: actorUserId,
        tokenHash,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });
    await this.audit.log({
      actorUserId, targetUserId: id, action: 'USER_PASSWORD_RESET_INITIATED',
      entityType: 'User', entityId: id, outcome: 'SUCCESS', ipAddress: ip, userAgent: ua,
    });
    // Return token once to admin for secure delivery; never store plain.
    return {
      message: 'Reposição iniciada. Entregue o token de forma segura ao utilizador.',
      resetToken: rawToken,
      expiresInMinutes: 30,
    };
  }
}
