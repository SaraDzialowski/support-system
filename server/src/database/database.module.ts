import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfig } from '../config/configuration';
import {
  Applicant,
  ApplicationUser,
  AuditLog,
  District,
  GovernmentOffice,
  OrganizationType,
  RequestStatus,
  SavedQuery,
  SupportDomain,
  SupportRequest,
} from './entities';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => ({
        type: 'better-sqlite3',
        database: config.get('database.path', { infer: true }),
        entities: [
          GovernmentOffice,
          SupportDomain,
          OrganizationType,
          District,
          RequestStatus,
          Applicant,
          SupportRequest,
          ApplicationUser,
          SavedQuery,
          AuditLog,
        ],
        // POC only: auto-sync schema from entities. A real deployment would
        // use versioned TypeORM migrations instead (see README "בסיס נתונים").
        synchronize: true,
      }),
    }),
  ],
})
export class DatabaseModule {}
