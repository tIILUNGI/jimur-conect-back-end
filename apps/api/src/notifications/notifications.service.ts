import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}
  listForUser(userId: string) { return this.prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 50 }); }
  async markRead(userId: string, id: string) { return this.prisma.notification.updateMany({ where: { id, userId }, data: { status: 'READ', readAt: new Date() } }); }
  async markAllRead(userId: string) { return this.prisma.notification.updateMany({ where: { userId, status: 'UNREAD' }, data: { status: 'READ', readAt: new Date() } }); }
  async createForUser(userId: string, title: string, message: string, type = 'SYSTEM') {
    return this.prisma.notification.create({ data: { userId, title, message, type } });
  }
  async notifyByPermission(permissionCode: string, title: string, message: string, type = 'SYSTEM') {
    const users = await this.prisma.user.findMany({
      where: { status: { not: 'SUSPENDED' }, roles: { some: { role: { permissions: { some: { permission: { code: permissionCode } } } } } } },
      select: { id: true },
    });
    if (!users.length) return { count: 0 };
    await this.prisma.notification.createMany({
      data: users.map((u) => ({ userId: u.id, title, message, type })),
    });
    return { count: users.length };
  }
}
