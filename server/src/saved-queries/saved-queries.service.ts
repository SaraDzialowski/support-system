import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditAction } from '../database/entities';
import { AuditService } from '../audit/audit.service';
import { SearchCriteriaDto } from '../support-requests/dto/search-criteria.dto';
import { SearchResultDto } from '../support-requests/dto/search-result.dto';
import { SupportRequestsService } from '../support-requests/support-requests.service';
import { CreateSavedQueryDto } from './dto/create-saved-query.dto';
import { SavedQueryDto } from './dto/saved-query.dto';
import { UpdateSavedQueryDto } from './dto/update-saved-query.dto';
import { SavedQueriesRepository } from './saved-queries.repository';
import type { SavedQuery } from '../database/entities';

/**
 * CRUD + rerun for saved searches. The filter criteria is stored as JSON
 * (SavedQuery.filterCriteria) rather than normalized columns, on purpose:
 * SearchCriteriaDto is the one shape shared with the search form and the NL
 * parser, so a saved query never drifts out of sync with what search() accepts.
 */
@Injectable()
export class SavedQueriesService {
  constructor(
    private readonly savedQueriesRepository: SavedQueriesRepository,
    private readonly supportRequestsService: SupportRequestsService,
    private readonly auditService: AuditService,
  ) {}

  async list(governmentOfficeId: string): Promise<SavedQueryDto[]> {
    const rows =
      await this.savedQueriesRepository.findAllForOffice(governmentOfficeId);
    return rows.map((row) => this.toDto(row));
  }

  async create(
    governmentOfficeId: string,
    userId: string,
    dto: CreateSavedQueryDto,
  ): Promise<SavedQueryDto> {
    const generatedQuestion = await this.supportRequestsService.buildQuestion(
      governmentOfficeId,
      dto.filterCriteria,
    );

    const entity = this.savedQueriesRepository.create({
      governmentOfficeId,
      createdByUserId: userId,
      name: dto.name,
      description: dto.description ?? null,
      filterCriteria: JSON.stringify(dto.filterCriteria),
      generatedQuestion,
      sourceNlText: dto.sourceNlText ?? null,
    });
    const saved = await this.savedQueriesRepository.save(entity);

    await this.auditService.record({
      userId,
      action: AuditAction.SavedQueryCreated,
      entityType: 'SavedQuery',
      entityId: saved.id,
      details: dto,
    });
    return this.toDto(saved);
  }

  async update(
    governmentOfficeId: string,
    userId: string,
    id: string,
    dto: UpdateSavedQueryDto,
  ): Promise<SavedQueryDto> {
    const entity = await this.findOwnedOrThrow(governmentOfficeId, id);

    if (dto.name !== undefined) entity.name = dto.name;
    if (dto.description !== undefined)
      entity.description = dto.description ?? null;
    if (dto.filterCriteria !== undefined) {
      entity.filterCriteria = JSON.stringify(dto.filterCriteria);
      entity.generatedQuestion =
        await this.supportRequestsService.buildQuestion(
          governmentOfficeId,
          dto.filterCriteria,
        );
    }

    const saved = await this.savedQueriesRepository.save(entity);
    await this.auditService.record({
      userId,
      action: AuditAction.SavedQueryUpdated,
      entityType: 'SavedQuery',
      entityId: id,
      details: dto,
    });
    return this.toDto(saved);
  }

  async remove(
    governmentOfficeId: string,
    userId: string,
    id: string,
  ): Promise<void> {
    const entity = await this.findOwnedOrThrow(governmentOfficeId, id);
    await this.savedQueriesRepository.remove(entity);
    await this.auditService.record({
      userId,
      action: AuditAction.SavedQueryDeleted,
      entityType: 'SavedQuery',
      entityId: id,
    });
  }

  async run(
    governmentOfficeId: string,
    userId: string,
    id: string,
  ): Promise<SearchResultDto> {
    const entity = await this.findOwnedOrThrow(governmentOfficeId, id);
    const criteria = JSON.parse(entity.filterCriteria) as SearchCriteriaDto;

    entity.lastRunAt = new Date();
    await this.savedQueriesRepository.save(entity);
    await this.auditService.record({
      userId,
      action: AuditAction.SavedQueryRerun,
      entityType: 'SavedQuery',
      entityId: id,
    });

    return this.supportRequestsService.search(
      governmentOfficeId,
      userId,
      criteria,
    );
  }

  private async findOwnedOrThrow(
    governmentOfficeId: string,
    id: string,
  ): Promise<SavedQuery> {
    const entity = await this.savedQueriesRepository.findOneForOffice(
      governmentOfficeId,
      id,
    );
    if (!entity) {
      throw new NotFoundException('שאילתה שמורה לא נמצאה');
    }
    return entity;
  }

  private toDto(entity: SavedQuery): SavedQueryDto {
    return {
      id: entity.id,
      name: entity.name,
      description: entity.description,
      filterCriteria: JSON.parse(entity.filterCriteria) as SearchCriteriaDto,
      generatedQuestion: entity.generatedQuestion,
      sourceNlText: entity.sourceNlText,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      lastRunAt: entity.lastRunAt,
    };
  }
}
