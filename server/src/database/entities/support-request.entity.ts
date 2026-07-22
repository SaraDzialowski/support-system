import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Applicant } from './applicant.entity';
import { GovernmentOffice } from './government-office.entity';
import { RequestStatus } from './request-status.entity';
import { SupportDomain } from './support-domain.entity';

/** A single support (תמיכה) request — the core searchable record. */
@Entity('support_requests')
@Index(['governmentOfficeId', 'supportYear'])
@Index(['governmentOfficeId', 'statusId'])
@Index(['governmentOfficeId', 'supportDomainId'])
export class SupportRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => GovernmentOffice)
  @JoinColumn({ name: 'government_office_id' })
  governmentOffice: GovernmentOffice;

  @Column({ name: 'government_office_id' })
  governmentOfficeId: string;

  @ManyToOne(() => Applicant, { eager: true })
  @JoinColumn({ name: 'applicant_id' })
  applicant: Applicant;

  @Column({ name: 'applicant_id' })
  applicantId: string;

  @ManyToOne(() => SupportDomain, { eager: true })
  @JoinColumn({ name: 'support_domain_id' })
  supportDomain: SupportDomain;

  @Column({ name: 'support_domain_id' })
  supportDomainId: string;

  @ManyToOne(() => RequestStatus, { eager: true })
  @JoinColumn({ name: 'status_id' })
  status: RequestStatus;

  @Column({ name: 'status_id' })
  statusId: string;

  @Column({ name: 'support_year' })
  supportYear: number;

  @Column({ length: 300 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'requested_amount' })
  requestedAmount: number;

  @Column({ name: 'approved_amount', type: 'int', nullable: true })
  approvedAmount: number | null;

  @Column({ name: 'submitted_date', type: 'date' })
  submittedDate: string;

  @Column({ name: 'decision_date', type: 'date', nullable: true })
  decisionDate: string | null;

  /**
   * Open-ended seam for future domain-specific fields (e.g. a sport-only
   * "league level" field) without a schema migration or touching the
   * search/service layer. Left unused in this POC on purpose.
   */
  @Column({ name: 'extra_attributes', type: 'text', nullable: true })
  extraAttributes: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
