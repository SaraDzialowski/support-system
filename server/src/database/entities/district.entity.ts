import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Lookup: geographic district (מחוז) used for segmentation/filtering. */
@Entity('districts')
export class District {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 50 })
  code: string;

  @Column({ length: 100 })
  name: string;

  @Column({ name: 'sort_order', default: 0 })
  sortOrder: number;
}
