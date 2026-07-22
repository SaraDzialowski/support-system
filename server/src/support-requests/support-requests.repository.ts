import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { SupportRequest } from '../database/entities';
import {
  SearchCriteriaDto,
  SegmentByOption,
  SortByOption,
  SortDirection,
} from './dto/search-criteria.dto';

export interface RawChartBucket {
  bucketKey: string;
  bucketLabel: string;
  count: string;
  totalRequestedAmount: string;
  totalApprovedAmount: string;
}

const SORT_COLUMNS: Record<SortByOption, string> = {
  [SortByOption.SubmittedDate]: 'sr.submittedDate',
  [SortByOption.DecisionDate]: 'sr.decisionDate',
  [SortByOption.RequestedAmount]: 'sr.requestedAmount',
  [SortByOption.ApprovedAmount]: 'sr.approvedAmount',
  [SortByOption.SupportYear]: 'sr.supportYear',
};

const SEGMENT_COLUMNS: Record<SegmentByOption, { key: string; label: string }> =
  {
    [SegmentByOption.Year]: { key: 'sr.supportYear', label: 'sr.supportYear' },
    [SegmentByOption.District]: {
      key: 'district.code',
      label: 'district.name',
    },
    [SegmentByOption.SupportDomain]: {
      key: 'supportDomain.code',
      label: 'supportDomain.name',
    },
    [SegmentByOption.OrganizationType]: {
      key: 'organizationType.code',
      label: 'organizationType.name',
    },
    [SegmentByOption.Status]: { key: 'status.code', label: 'status.name' },
  };

/**
 * Repository Pattern layer: the only place that knows how SearchCriteriaDto
 * turns into TypeORM query-builder calls. SupportRequestsService (and
 * anything else that needs support-request data) never touches TypeORM directly.
 */
@Injectable()
export class SupportRequestsRepository {
  constructor(
    @InjectRepository(SupportRequest)
    private readonly repository: Repository<SupportRequest>,
  ) {}

  private baseQuery(
    governmentOfficeId: string,
    criteria: SearchCriteriaDto,
  ): SelectQueryBuilder<SupportRequest> {
    const qb = this.repository
      .createQueryBuilder('sr')
      .innerJoinAndSelect('sr.applicant', 'applicant')
      .innerJoinAndSelect('applicant.organizationType', 'organizationType')
      .innerJoinAndSelect('applicant.district', 'district')
      .innerJoinAndSelect('sr.supportDomain', 'supportDomain')
      .innerJoinAndSelect('sr.status', 'status')
      .where('sr.governmentOfficeId = :governmentOfficeId', {
        governmentOfficeId,
      });

    if (criteria.districtIds?.length) {
      qb.andWhere('district.id IN (:...districtIds)', {
        districtIds: criteria.districtIds,
      });
    }
    if (criteria.organizationTypeIds?.length) {
      qb.andWhere('organizationType.id IN (:...organizationTypeIds)', {
        organizationTypeIds: criteria.organizationTypeIds,
      });
    }
    if (criteria.supportDomainIds?.length) {
      qb.andWhere('supportDomain.id IN (:...supportDomainIds)', {
        supportDomainIds: criteria.supportDomainIds,
      });
    }
    if (criteria.statusIds?.length) {
      qb.andWhere('status.id IN (:...statusIds)', {
        statusIds: criteria.statusIds,
      });
    }
    if (criteria.yearFrom != null) {
      qb.andWhere('sr.supportYear >= :yearFrom', {
        yearFrom: criteria.yearFrom,
      });
    }
    if (criteria.yearTo != null) {
      qb.andWhere('sr.supportYear <= :yearTo', { yearTo: criteria.yearTo });
    }
    return qb;
  }

  async search(
    governmentOfficeId: string,
    criteria: SearchCriteriaDto,
    page: number,
    pageSize: number,
  ): Promise<{ rows: SupportRequest[]; total: number }> {
    const sortColumn = criteria.sortBy
      ? SORT_COLUMNS[criteria.sortBy]
      : 'sr.submittedDate';
    const sortDirection =
      criteria.sortDirection === SortDirection.Asc ? 'ASC' : 'DESC';

    const [rows, total] = await this.baseQuery(governmentOfficeId, criteria)
      .orderBy(sortColumn, sortDirection)
      .addOrderBy('sr.id', sortDirection)
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();
    return { rows, total };
  }

  async aggregate(
    governmentOfficeId: string,
    criteria: SearchCriteriaDto,
    segmentBy: SegmentByOption,
  ): Promise<RawChartBucket[]> {
    const columns = SEGMENT_COLUMNS[segmentBy];
    const qb = this.baseQuery(governmentOfficeId, criteria);
    return qb
      .select(columns.key, 'bucketKey')
      .addSelect(columns.label, 'bucketLabel')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(sr.requestedAmount)', 'totalRequestedAmount')
      .addSelect('SUM(COALESCE(sr.approvedAmount, 0))', 'totalApprovedAmount')
      .groupBy(columns.key)
      .addGroupBy(columns.label)
      .orderBy(columns.key, 'ASC')
      .getRawMany<RawChartBucket>();
  }

  async getYearRange(
    governmentOfficeId: string,
  ): Promise<{ min: number | null; max: number | null }> {
    const raw = await this.repository
      .createQueryBuilder('sr')
      .select('MIN(sr.supportYear)', 'min')
      .addSelect('MAX(sr.supportYear)', 'max')
      .where('sr.governmentOfficeId = :governmentOfficeId', {
        governmentOfficeId,
      })
      .getRawOne<{ min: number | null; max: number | null }>();
    return { min: raw?.min ?? null, max: raw?.max ?? null };
  }
}
