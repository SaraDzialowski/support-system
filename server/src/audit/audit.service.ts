import { Injectable, Logger } from '@nestjs/common';
import { AuditAction } from '../database/entities';
import { AuditRepository } from './audit.repository';

export interface RecordAuditEntryInput {
  userId: string | null;
  action: AuditAction;
  entityType?: string;
  entityId?: string;
  details?: unknown;
}

/**
 * Single write path for the audit trail. Every search, NL-parse, and saved-query
 * mutation goes through here — required for a government system and useful
 * as the first place to look when investigating "who did what" (see
 * docs/planning-answers.md, שאלה 7).
 */
@Injectable()
export class AuditService {
  private readonly logger = new Logger('Audit');

  constructor(private readonly auditRepository: AuditRepository) {}

  async record(input: RecordAuditEntryInput): Promise<void> {
    const entry = this.auditRepository.create({
      userId: input.userId,
      action: input.action,
      entityType: input.entityType ?? null,
      entityId: input.entityId ?? null,
      details:
        input.details !== undefined ? JSON.stringify(input.details) : null,
    });

    try {
      await this.auditRepository.save(entry);
    } catch (error) {
      // Auditing must never break the primary flow it's observing.
      this.logger.error(
        'Failed to write audit log entry',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
