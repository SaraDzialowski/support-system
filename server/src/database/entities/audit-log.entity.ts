import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum AuditAction {
  SearchExecuted = 'SEARCH_EXECUTED',
  NlQueryParsed = 'NL_QUERY_PARSED',
  SavedQueryCreated = 'SAVED_QUERY_CREATED',
  SavedQueryUpdated = 'SAVED_QUERY_UPDATED',
  SavedQueryDeleted = 'SAVED_QUERY_DELETED',
  SavedQueryRerun = 'SAVED_QUERY_RERUN',
}

/**
 * Append-only audit trail. Every mutating/search action writes one row here —
 * required for a government system regardless of which DB engine backs it.
 */
@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ name: 'timestamp' })
  timestamp: Date;

  @Column({ name: 'user_id', type: 'varchar', nullable: true })
  userId: string | null;

  @Column({ type: 'varchar', length: 50 })
  action: AuditAction;

  @Column({ name: 'entity_type', type: 'varchar', length: 100, nullable: true })
  entityType: string | null;

  @Column({ name: 'entity_id', type: 'varchar', nullable: true })
  entityId: string | null;

  /** Free-form JSON snapshot (e.g. the filter criteria that was executed). */
  @Column({ type: 'text', nullable: true })
  details: string | null;
}
