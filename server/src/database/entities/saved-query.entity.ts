import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApplicationUser } from './application-user.entity';
import { GovernmentOffice } from './government-office.entity';

/**
 * A saved search: structured filter criteria + the human-readable question
 * generated from it, so re-running never re-derives the phrasing.
 */
@Entity('saved_queries')
export class SavedQuery {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'government_office_id' })
  governmentOfficeId: string;

  @ManyToOne(() => GovernmentOffice)
  @JoinColumn({ name: 'government_office_id' })
  governmentOffice: GovernmentOffice;

  @ManyToOne(() => ApplicationUser, { nullable: true })
  @JoinColumn({ name: 'created_by_user_id' })
  createdBy: ApplicationUser | null;

  @Column({ name: 'created_by_user_id', type: 'varchar', nullable: true })
  createdByUserId: string | null;

  @Column({ length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** Serialized SearchCriteriaDto — the single source of truth for re-running. */
  @Column({ name: 'filter_criteria', type: 'text' })
  filterCriteria: string;

  /** The generated Hebrew "שאלה קריאה" for this filter, cached at save time. */
  @Column({ name: 'generated_question', type: 'text' })
  generatedQuestion: string;

  /** If created via free-text NL search, the original question the user typed. */
  @Column({ name: 'source_nl_text', type: 'text', nullable: true })
  sourceNlText: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'last_run_at', type: 'datetime', nullable: true })
  lastRunAt: Date | null;
}
