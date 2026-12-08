import { Controller, Get, Param, Post, Res, UploadedFile, UseInterceptors, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { UploadsService } from './uploads.service';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { createReadStream } from 'fs';

@Controller('uploads')
export class UploadsController {
  constructor(private svc: UploadsService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file: any, @Body() body: any, @CurrentUser() user: AuthUser) {
    return this.svc.save(file, body, user);
  }

  @Get(':id/meta')
  async meta(@Param('id') id: string) {
    return this.svc.getMeta(id);
  }

  @Get(':id')
  async download(@Param('id') id: string, @Res() res: Response) {
    const { abs, f } = await this.svc.getFilePath(id);
    res.setHeader('Content-Type', f.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(f.originalName)}"`);
    createReadStream(abs).pipe(res);
  }
}
