import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { GovernmentOffice } from './government-office.entity';

/**
 * A support domain (culture, sport, museums, ...) scoped to a government office.
 * New domains are added as data rows — this is the seam that answers
 * "add new support types without a meaningful code change".
 */
@Entity('support_domains')
export class SupportDomain {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => GovernmentOffice, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'government_office_id' })
  governmentOffice: GovernmentOffice;

  @Column({ name: 'government_office_id' })
  governmentOfficeId: string;

  @Column({ length: 50 })
  code: string;

  @Column({ length: 200 })
  name: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'sort_order', default: 0 })
  sortOrder: number;
}
