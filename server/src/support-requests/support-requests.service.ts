import { Injectable } from '@nestjs/common';
import { AuditAction } from '../database/entities';
import { AuditService } from '../audit/audit.service';
import { LookupsService } from '../lookups/lookups.service';
import { SearchCriteriaDto, SegmentByOption } from './dto/search-criteria.dto';
import {
  ChartBucketDto,
  SearchResultDto,
  SupportRequestRowDto,
} from './dto/search-result.dto';
import {
  QuestionBuilderService,
  ResolvedCriteria,
} from './question-builder.service';
import { SupportRequestsRepository } from './support-requests.repository';

@Injectable()
export class SupportRequestsService {
  constructor(
    private readonly repository: SupportRequestsRepository,
    private readonly lookupsService: LookupsService,
    private readonly questionBuilder: QuestionBuilderService,
    private readonly auditService: AuditService,
  ) {}

  async resolveCriteriaNames(
    governmentOfficeId: string,
    criteria: SearchCriteriaDto,
  ): Promise<ResolvedCriteria> {
    const [allDistricts, allOrganizationTypes, allStatuses, allSupportDomains] =
      await Promise.all([
        this.lookupsService.getDistricts(),
        this.lookupsService.getOrganizationTypes(),
        this.lookupsService.getRequestStatuses(),
        this.lookupsService.getSupportDomains(governmentOfficeId),
      ]);

    const pick = <T extends { id: string }>(list: T[], ids?: string[]): T[] =>
      ids?.length ? list.filter((item) => ids.includes(item.id)) : [];

    return {
      districts: pick(allDistricts, criteria.districtIds),
      organizationTypes: pick(
        allOrganizationTypes,
        criteria.organizationTypeIds,
      ),
      statuses: pick(allStatuses, criteria.statusIds),
      supportDomains: pick(allSupportDomains, criteria.supportDomainIds),
      yearFrom: criteria.yearFrom,
      yearTo: criteria.yearTo,
      segmentBy: criteria.segmentBy,
      sortBy: criteria.sortBy,
      sortDirection: criteria.sortDirection,
      pageSize: criteria.pageSize,
    };
  }

  async buildQuestion(
    governmentOfficeId: string,
    criteria: SearchCriteriaDto,
  ): Promise<string> {
    const resolved = await this.resolveCriteriaNames(
      governmentOfficeId,
      criteria,
    );
    return this.questionBuilder.build(resolved);
  }

  async search(
    governmentOfficeId: string,
    userId: string,
    criteria: SearchCriteriaDto,
  ): Promise<SearchResultDto> {
    const page = criteria.page ?? 1;
    const pageSize = criteria.pageSize ?? 25;
    const segmentBy = criteria.segmentBy ?? SegmentByOption.Year;

    const [question, { rows, total }, rawBuckets] = await Promise.all([
      this.buildQuestion(governmentOfficeId, criteria),
      this.repository.search(governmentOfficeId, criteria, page, pageSize),
      this.repository.aggregate(governmentOfficeId, criteria, segmentBy),
    ]);

    await this.auditService.record({
      userId,
      action: AuditAction.SearchExecuted,
      entityType: 'SupportRequest',
      details: criteria,
    });

    return {
      question,
      total,
      page,
      pageSize,
      rows: rows.map((sr): SupportRequestRowDto => ({
        id: sr.id,
        applicantName: sr.applicant.name,
        organizationTypeName: sr.applicant.organizationType.name,
        organizationTypeCode: sr.applicant.organizationType.code,
        districtName: sr.applicant.district.name,
        supportDomainName: sr.supportDomain.name,
        supportDomainCode: sr.supportDomain.code,
        statusName: sr.status.name,
        statusCode: sr.status.code,
        supportYear: sr.supportYear,
        title: sr.title,
        requestedAmount: sr.requestedAmount,
        approvedAmount: sr.approvedAmount,
        submittedDate: sr.submittedDate,
        decisionDate: sr.decisionDate,
      })),
      chart: {
        segmentBy,
        buckets: rawBuckets.map((bucket): ChartBucketDto => ({
          key: String(bucket.bucketKey),
          label: String(bucket.bucketLabel),
          count: Number(bucket.count),
          totalRequestedAmount: Number(bucket.totalRequestedAmount),
          totalApprovedAmount: Number(bucket.totalApprovedAmount),
        })),
      },
    };
  }

  getYearRange(
    governmentOfficeId: string,
  ): Promise<{ min: number | null; max: number | null }> {
    return this.repository.getYearRange(governmentOfficeId);
  }
}
