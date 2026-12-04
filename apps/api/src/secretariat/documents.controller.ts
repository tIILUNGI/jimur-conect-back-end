import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { SecretariatService } from './secretariat.service';
import { CreateDocumentDto, UpdateDocumentDto } from './dto';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { PERMISSIONS } from '../rbac/permissions.constants';

@Controller('documents')
export class DocumentsController {
  constructor(private svc: SecretariatService) {}
  @Get() @RequirePermissions(PERMISSIONS.SECRETARIAT_VIEW) list() { return this.svc.listDocuments(); }
  @Post() @RequirePermissions(PERMISSIONS.SECRETARIAT_MANAGE) create(@Body() dto: CreateDocumentDto, @CurrentUser() u: AuthUser) { return this.svc.createDocument(dto, u.id); }
  @Patch(':id') @RequirePermissions(PERMISSIONS.SECRETARIAT_MANAGE) update(@Param('id') id: string, @Body() dto: UpdateDocumentDto, @CurrentUser() u: AuthUser) { return this.svc.updateDocument(id, dto, u.id); }
}
