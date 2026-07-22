import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/**
 * Lookup: request status (הוגשה / בבדיקה / אושרה / נדחתה).
 * Modeled as data (not a hardcoded enum) so a status can be renamed/added
 * per office without a deployment. `code` is the stable key business logic
 * and the NL parser key off — never the Hebrew `name` or the row id.
 */
@Entity('request_statuses')
export class RequestStatus {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  code: string;

  @Column({ length: 100 })
  name: string;

  @Column({ name: 'sort_order', default: 0 })
  sortOrder: number;
}
