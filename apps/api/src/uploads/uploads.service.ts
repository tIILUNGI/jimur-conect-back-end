import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { randomUUID } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED = new Set(['application/pdf','image/png','image/jpeg','image/webp','text/plain','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']);

type UploadFile = { originalname: string; mimetype: string; size: number; buffer: Buffer };

@Injectable()
export class UploadsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  private storageDir() {
    const dir = process.env.STORAGE_DIR ? path.resolve(process.env.STORAGE_DIR) : path.resolve(process.cwd(), 'storage');
    return dir;
  }

  async save(file: UploadFile, dto: any, actor: { id: string; permissions?: string[] }) {
    if (!file) throw new BadRequestException('Ficheiro obrigatório.');
    if (file.size > MAX_SIZE) throw new BadRequestException('Ficheiro excede o limite de 10MB.');
    if (!ALLOWED.has(file.mimetype)) throw new BadRequestException('Tipo de ficheiro não permitido.');
    const kind = dto.kind || 'OTHER';
    const permMap: Record<string, string> = { RECEIPT: 'finance.manage', DOCUMENT: 'secretariat.manage', EVIDENCE: 'activities.manage' };
    const needed = permMap[kind];
    if (needed && !actor.permissions?.includes(needed) && !actor.permissions?.includes('users.manage')) {
      throw new ForbiddenException('Sem permissão para carregar este tipo de ficheiro.');
    }

    const now = new Date();
    const relDir = path.join('uploads', String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, '0'));
    const absDir = path.join(this.storageDir(), relDir);
    fs.mkdirSync(absDir, { recursive: true });
    const safeExt = path.extname(file.originalname || '').slice(0, 10).replace(/[^a-zA-Z0-9.]/g, '');
    const filename = `${randomUUID()}${safeExt}`;
    const absPath = path.join(absDir, filename);
    fs.writeFileSync(absPath, file.buffer);

    const record = await (this.prisma as any).storedFile.create({
      data: {
        originalName: (file.originalname || 'ficheiro').slice(0, 255),
        mimeType: file.mimetype,
        size: file.size,
        storagePath: path.join(relDir, filename).replace(/\\/g, '/'),
        kind,
        entityType: dto.entityType || null,
        entityId: dto.entityId || null,
        uploadedById: actor.id,
      },
    });
    await this.audit.log({ actorUserId: actor.id, action: 'FILE_UPLOADED', entityType: 'StoredFile', entityId: record.id, metadata: { kind, entityType: dto.entityType, entityId: dto.entityId, size: file.size } });
    return record;
  }

  async getMeta(id: string) {
    const f = await (this.prisma as any).storedFile.findUnique({ where: { id }, include: { uploadedBy: { select: { id: true, fullName: true } } } });
    if (!f) throw new NotFoundException('Ficheiro não encontrado.');
    return f;
  }

  async getFilePath(id: string) {
    const f = await this.getMeta(id);
    const abs = path.join(this.storageDir(), f.storagePath);
    if (!fs.existsSync(abs)) throw new NotFoundException('Ficheiro não encontrado no armazenamento.');
    return { abs, f };
  }
}
