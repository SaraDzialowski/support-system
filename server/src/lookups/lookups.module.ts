import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  District,
  OrganizationType,
  RequestStatus,
  SupportDomain,
} from '../database/entities';
import { LookupsController } from './lookups.controller';
import { LookupsRepository } from './lookups.repository';
import { LookupsService } from './lookups.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      District,
      OrganizationType,
      RequestStatus,
      SupportDomain,
    ]),
  ],
  controllers: [LookupsController],
  providers: [LookupsService, LookupsRepository],
  exports: [LookupsService],
})
export class LookupsModule {}
