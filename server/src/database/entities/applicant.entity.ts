import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { District } from './district.entity';
import { OrganizationType } from './organization-type.entity';

/** The submitting body (עמותה / רשות מקומית / ...) — normalized out so one applicant can have many requests over the years. */
@Entity('applicants')
@Index(['districtId'])
@Index(['organizationTypeId'])
export class Applicant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 300 })
  name: string;

  @Column({
    name: 'registration_number',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  registrationNumber: string | null;

  @ManyToOne(() => OrganizationType, { eager: true })
  @JoinColumn({ name: 'organization_type_id' })
  organizationType: OrganizationType;

  @Column({ name: 'organization_type_id' })
  organizationTypeId: string;

  @ManyToOne(() => District, { eager: true })
  @JoinColumn({ name: 'district_id' })
  district: District;

  @Column({ name: 'district_id' })
  districtId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
