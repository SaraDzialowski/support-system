import { Inject, Injectable } from '@nestjs/common';
import { AuditAction } from '../database/entities';
import { AuditService } from '../audit/audit.service';
import { LookupsService } from '../lookups/lookups.service';
import { SupportRequestsService } from '../support-requests/support-requests.service';
import { AI_QUERY_PROVIDER } from './ai-query-provider.interface';
import type { AiQueryProvider } from './ai-query-provider.interface';
import { NlQueryResultDto } from './dto/nl-query-result.dto';

@Injectable()
export class NlQueryService {
  constructor(
    @Inject(AI_QUERY_PROVIDER) private readonly provider: AiQueryProvider,
    private readonly lookupsService: LookupsService,
    private readonly supportRequestsService: SupportRequestsService,
    private readonly auditService: AuditService,
  ) {}

  async parse(
    governmentOfficeId: string,
    userId: string,
    text: string,
  ): Promise<NlQueryResultDto> {
    const [districts, organizationTypes, statuses, supportDomains] =
      await Promise.all([
        this.lookupsService.getDistricts(),
        this.lookupsService.getOrganizationTypes(),
        this.lookupsService.getRequestStatuses(),
        this.lookupsService.getSupportDomains(governmentOfficeId),
      ]);

    const result = await this.provider.parse(text, {
      governmentOfficeId,
      districts,
      organizationTypes,
      statuses,
      supportDomains,
    });
    const question = await this.supportRequestsService.buildQuestion(
      governmentOfficeId,
      result.criteria,
    );

    await this.auditService.record({
      userId,
      action: AuditAction.NlQueryParsed,
      entityType: 'NlQuery',
      details: {
        text,
        provider: this.provider.name,
        criteria: result.criteria,
        confidence: result.confidence,
      },
    });

    return {
      criteria: result.criteria,
      question,
      confidence: result.confidence,
      matchedTerms: result.matchedTerms,
      providerName: this.provider.name,
    };
  }
}
