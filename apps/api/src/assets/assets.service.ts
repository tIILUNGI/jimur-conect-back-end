import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class AssetsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}
  list() { return this.prisma.asset.findMany({ orderBy: { createdAt: 'desc' }, include: { movements: { orderBy: { date: 'desc' }, take: 5 } } }); }
  async create(dto: any, actorId?: string) {
    const data: any = { ...dto }; if (dto.acquisitionDate) data.acquisitionDate = new Date(dto.acquisitionDate);
    const a = await this.prisma.asset.create({ data });
    await this.audit.log({ actorUserId: actorId, action: 'ASSET_CREATED', entityType: 'Asset', entityId: a.id });
    return a;
  }
  async update(id: string, dto: any, actorId?: string) {
    if (!await this.prisma.asset.findUnique({ where: { id } })) throw new NotFoundException('Bem não encontrado.');
    const data: any = { ...dto }; if (dto.acquisitionDate) data.acquisitionDate = new Date(dto.acquisitionDate);
    const a = await this.prisma.asset.update({ where: { id }, data });
    await this.audit.log({ actorUserId: actorId, action: 'ASSET_UPDATED', entityType: 'Asset', entityId: id });
    return a;
  }
  async addMovement(assetId: string, dto: any, actorId?: string) {
    if (!await this.prisma.asset.findUnique({ where: { id: assetId } })) throw new NotFoundException('Bem não encontrado.');
    return this.prisma.assetMovement.create({ data: { assetId, type: dto.type, date: dto.date ? new Date(dto.date) : new Date(), details: dto.details, createdBy: actorId } });
  }
}
