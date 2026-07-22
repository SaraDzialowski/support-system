import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { AuditLog } from '../database/entities';

/**
 * Repository Pattern layer for the audit trail. AuditService never imports
 * TypeORM directly — this class is the only place that does.
 */
@Injectable()
export class AuditRepository {
  constructor(
    @InjectRepository(AuditLog)
    private readonly repository: Repository<AuditLog>,
  ) {}

  create(data: DeepPartial<AuditLog>): AuditLog {
    return this.repository.create(data);
  }

  save(entity: AuditLog): Promise<AuditLog> {
    return this.repository.save(entity);
  }
}
