import { Module } from '@nestjs/common';
import { SecretariatService } from './secretariat.service';
import { MeetingsController } from './meetings.controller';
import { MinutesController } from './minutes.controller';
import { CorrespondenceController } from './correspondence.controller';
import { DocumentsController } from './documents.controller';

@Module({
  controllers: [MeetingsController, MinutesController, CorrespondenceController, DocumentsController],
  providers: [SecretariatService],
})
export class SecretariatModule {}
