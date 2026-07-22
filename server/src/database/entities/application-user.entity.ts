import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

/** Fixed set of in-app roles — kept as an enum (unlike the business lookups) because authorization code branches on it at compile time. */
export enum UserRole {
  MinistryEmployee = 'MINISTRY_EMPLOYEE',
  CommitteeMember = 'COMMITTEE_MEMBER',
  Accountant = 'ACCOUNTANT',
  Admin = 'ADMIN',
}

/**
 * Minimal user record for a POC without real authentication.
 * In production this row would be provisioned by the government SSO/IdP
 * (see README "הרשאות") — the request pipeline already reads the acting
 * user from a header (see auth.middleware.ts) so swapping in real auth
 * later doesn't touch business logic.
 */
@Entity('application_users')
export class ApplicationUser {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'full_name', length: 200 })
  fullName: string;

  @Column({ unique: true, length: 200 })
  email: string;

  @Column({ type: 'varchar', length: 50 })
  role: UserRole;

  @Column({ name: 'government_office_id', type: 'varchar', nullable: true })
  governmentOfficeId: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
