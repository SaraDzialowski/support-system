import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { SavedQuery } from '../database/entities';

/**
 * Repository Pattern layer for saved queries. SavedQueriesService never
 * imports TypeORM directly — this class is the only place that does.
 */
@Injectable()
export class SavedQueriesRepository {
  constructor(
    @InjectRepository(SavedQuery)
    private readonly repository: Repository<SavedQuery>,
  ) {}

  findAllForOffice(governmentOfficeId: string): Promise<SavedQuery[]> {
    return this.repository.find({
      where: { governmentOfficeId },
      order: { updatedAt: 'DESC' },
    });
  }

  findOneForOffice(
    governmentOfficeId: string,
    id: string,
  ): Promise<SavedQuery | null> {
    return this.repository.findOne({ where: { id, governmentOfficeId } });
  }

  create(data: DeepPartial<SavedQuery>): SavedQuery {
    return this.repository.create(data);
  }

  save(entity: SavedQuery): Promise<SavedQuery> {
    return this.repository.save(entity);
  }

  async remove(entity: SavedQuery): Promise<void> {
    await this.repository.remove(entity);
  }
}
