import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Lookup: type of applicant body (עמותה / רשות מקומית / אגודה / מוסד תרבות...). Data-driven, not an enum. */
@Entity('organization_types')
export class OrganizationType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  code: string;

  @Column({ length: 200 })
  name: string;

  @Column({ name: 'sort_order', default: 0 })
  sortOrder: number;
}
