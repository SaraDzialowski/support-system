import { AuditAction } from '../database/entities';
import { AuditService } from '../audit/audit.service';
import { LookupsService } from '../lookups/lookups.service';
import { SegmentByOption } from '../support-requests/dto/search-criteria.dto';
import { SupportRequestsService } from '../support-requests/support-requests.service';
import { AiQueryProvider } from './ai-query-provider.interface';
import { NlQueryService } from './nl-query.service';

/**
 * Orchestration test with every collaborator mocked — verifies NlQueryService
 * wires the provider, lookups, question builder, and audit trail together
 * correctly, independent of which AiQueryProvider implementation is active
 * (rule-based today, Claude if AI_PROVIDER=claude).
 */
describe('NlQueryService', () => {
  const districts = [{ id: 'd1', code: 'NORTH', name: 'צפון' }];
  const organizationTypes = [{ id: 'o1', code: 'NPO', name: 'עמותה' }];
  const statuses = [{ id: 's1', code: 'APPROVED', name: 'אושרה' }];
  const supportDomains = [{ id: 'sd1', code: 'CULTURE', name: 'תרבות' }];

  let provider: jest.Mocked<AiQueryProvider>;
  let lookupsService: jest.Mocked<LookupsService>;
  let supportRequestsService: jest.Mocked<
    Pick<SupportRequestsService, 'buildQuestion'>
  >;
  let auditService: jest.Mocked<Pick<AuditService, 'record'>>;
  let service: NlQueryService;

  const parsedCriteria = {
    districtIds: ['d1'],
    yearFrom: 2023,
    yearTo: 2023,
    segmentBy: SegmentByOption.Year,
    page: 1,
    pageSize: 25,
  };

  beforeEach(() => {
    provider = {
      name: 'rule-based',
      parse: jest.fn().mockResolvedValue({
        criteria: parsedCriteria,
        confidence: 0.8,
        matchedTerms: ['צפון', '2023'],
      }),
    };
    lookupsService = {
      getDistricts: jest.fn().mockResolvedValue(districts),
      getOrganizationTypes: jest.fn().mockResolvedValue(organizationTypes),
      getRequestStatuses: jest.fn().mockResolvedValue(statuses),
      getSupportDomains: jest.fn().mockResolvedValue(supportDomains),
    } as unknown as jest.Mocked<LookupsService>;
    supportRequestsService = {
      buildQuestion: jest
        .fn()
        .mockResolvedValue('הצג את כלל בקשות התמיכה במחוז צפון בשנת 2023.'),
    };
    auditService = { record: jest.fn().mockResolvedValue(undefined) };

    service = new NlQueryService(
      provider,
      lookupsService,
      supportRequestsService as unknown as SupportRequestsService,
      auditService as unknown as AuditService,
    );
  });

  it('builds a ProviderContext from all four lookup tables scoped to the office', async () => {
    await service.parse(
      'office-1',
      'user-1',
      'בקשות תמיכה במחוז צפון בשנת 2023',
    );

    expect(lookupsService.getDistricts).toHaveBeenCalled();
    expect(lookupsService.getOrganizationTypes).toHaveBeenCalled();
    expect(lookupsService.getRequestStatuses).toHaveBeenCalled();
    expect(lookupsService.getSupportDomains).toHaveBeenCalledWith('office-1');

    expect(provider.parse).toHaveBeenCalledWith(
      'בקשות תמיכה במחוז צפון בשנת 2023',
      {
        governmentOfficeId: 'office-1',
        districts,
        organizationTypes,
        statuses,
        supportDomains,
      },
    );
  });

  it('builds the readable question from the criteria the provider returned', async () => {
    await service.parse(
      'office-1',
      'user-1',
      'בקשות תמיכה במחוז צפון בשנת 2023',
    );

    expect(supportRequestsService.buildQuestion).toHaveBeenCalledWith(
      'office-1',
      parsedCriteria,
    );
  });

  it('records an audit entry with the original text, provider name, criteria, and confidence', async () => {
    await service.parse(
      'office-1',
      'user-42',
      'בקשות תמיכה במחוז צפון בשנת 2023',
    );

    expect(auditService.record).toHaveBeenCalledWith({
      userId: 'user-42',
      action: AuditAction.NlQueryParsed,
      entityType: 'NlQuery',
      details: {
        text: 'בקשות תמיכה במחוז צפון בשנת 2023',
        provider: 'rule-based',
        criteria: parsedCriteria,
        confidence: 0.8,
      },
    });
  });

  it('returns the full interpretation result to the caller', async () => {
    const result = await service.parse(
      'office-1',
      'user-1',
      'בקשות תמיכה במחוז צפון בשנת 2023',
    );

    expect(result).toEqual({
      criteria: parsedCriteria,
      question: 'הצג את כלל בקשות התמיכה במחוז צפון בשנת 2023.',
      confidence: 0.8,
      matchedTerms: ['צפון', '2023'],
      providerName: 'rule-based',
    });
  });

  it('works the same way regardless of which AiQueryProvider implementation is injected', async () => {
    const claudeProvider: jest.Mocked<AiQueryProvider> = {
      name: 'claude',
      parse: jest.fn().mockResolvedValue({
        criteria: parsedCriteria,
        confidence: 0.97,
        matchedTerms: ['צפון', '2023'],
      }),
    };
    const claudeService = new NlQueryService(
      claudeProvider,
      lookupsService,
      supportRequestsService as unknown as SupportRequestsService,
      auditService as unknown as AuditService,
    );

    const result = await claudeService.parse(
      'office-1',
      'user-1',
      'טקסט כלשהו',
    );

    expect(result.providerName).toBe('claude');
    expect(result.confidence).toBe(0.97);
    expect(auditService.record).toHaveBeenCalledWith(
      expect.objectContaining({
        details: expect.objectContaining({ provider: 'claude' }),
      }),
    );
  });
});
