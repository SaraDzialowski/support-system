import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { SavedQuery } from '../database/entities';
import { SupportRequestsModule } from '../support-requests/support-requests.module';
import { SavedQueriesController } from './saved-queries.controller';
import { SavedQueriesRepository } from './saved-queries.repository';
import { SavedQueriesService } from './saved-queries.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([SavedQuery]),
    SupportRequestsModule,
    AuditModule,
  ],
  controllers: [SavedQueriesController],
  providers: [SavedQueriesService, SavedQueriesRepository],
})
export class SavedQueriesModule {}
