import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditModule } from '../audit/audit.module';
import { SupportRequest } from '../database/entities';
import { LookupsModule } from '../lookups/lookups.module';
import { QuestionBuilderService } from './question-builder.service';
import { SupportRequestsController } from './support-requests.controller';
import { SupportRequestsRepository } from './support-requests.repository';
import { SupportRequestsService } from './support-requests.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([SupportRequest]),
    LookupsModule,
    AuditModule,
  ],
  controllers: [SupportRequestsController],
  providers: [
    SupportRequestsService,
    SupportRequestsRepository,
    QuestionBuilderService,
  ],
  exports: [SupportRequestsService],
})
export class SupportRequestsModule {}
