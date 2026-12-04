import { Module } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { CommitteesController } from './committees.controller';
import { ClassesController } from './classes.controller';
import { LeadershipController } from './leadership.controller';
import { CommitteeTasksController } from './committee-tasks.controller';
import { CommitteeTasksService } from './committee-tasks.service';
import { CommitteeOperationsController } from './committee-operations.controller';
import { CommitteeOperationsService } from './committee-operations.service';

@Module({
  controllers: [CommitteesController, ClassesController, LeadershipController, CommitteeTasksController, CommitteeOperationsController],
  providers: [OrganizationService, CommitteeTasksService, CommitteeOperationsService],
  exports: [OrganizationService],
})
export class OrganizationModule {}
