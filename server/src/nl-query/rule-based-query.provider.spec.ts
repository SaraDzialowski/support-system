import {
  DISTRICTS,
  ORGANIZATION_TYPES,
  REQUEST_STATUSES,
  SUPPORT_DOMAINS,
} from '../database/seed/reference-data';
import { LookupItemDto } from '../lookups/dto/lookup-item.dto';
import {
  SegmentByOption,
  SortByOption,
  SortDirection,
} from '../support-requests/dto/search-criteria.dto';
import { ProviderContext } from './ai-query-provider.interface';
import { RuleBasedQueryProvider } from './rule-based-query.provider';

/** Gives every seeded lookup row a stable, greppable id — "id-<CODE>" — so
 * assertions can reference `idFor(context.districts, 'NORTH')` instead of
 * fragile array indices. */
function withIds(
  items: readonly { code: string; name: string }[],
): LookupItemDto[] {
  return items.map((item) => ({ id: `id-${item.code}`, ...item }));
}

function idFor(items: LookupItemDto[], code: string): string {
  const item = items.find((i) => i.code === code);
  if (!item) throw new Error(`no lookup with code ${code}`);
  return item.id;
}

describe('RuleBasedQueryProvider', () => {
  let provider: RuleBasedQueryProvider;
  let context: ProviderContext;

  beforeEach(() => {
    provider = new RuleBasedQueryProvider();
    context = {
      governmentOfficeId: 'office-1',
      districts: withIds(DISTRICTS),
      organizationTypes: withIds(ORGANIZATION_TYPES),
      statuses: withIds(REQUEST_STATUSES),
      supportDomains: withIds(SUPPORT_DOMAINS),
    };
  });

  it('matches status, domain, district, and year range together', async () => {
    const result = await provider.parse(
      'כמה בקשות תמיכה אושרו בתחום התרבות במחוז הצפון בשנים 2023-2025?',
      context,
    );

    expect(result.criteria.statusIds).toEqual([
      idFor(context.statuses, 'APPROVED'),
    ]);
    expect(result.criteria.supportDomainIds).toEqual([
      idFor(context.supportDomains, 'CULTURE'),
    ]);
    expect(result.criteria.districtIds).toEqual([
      idFor(context.districts, 'NORTH'),
    ]);
    expect(result.criteria.yearFrom).toBe(2023);
    expect(result.criteria.yearTo).toBe(2025);
    expect(result.confidence).toBeGreaterThan(0.7);
  });

  it('does not match "אירועי תרבות" as the plain CULTURE domain', async () => {
    const result = await provider.parse('אירועי תרבות בחיפה', context);

    expect(result.criteria.supportDomainIds).toEqual([
      idFor(context.supportDomains, 'CULTURAL_EVENTS'),
    ]);
  });

  it('does not let "מרכז תרבותי" (a cultural institution) also match the CENTER district', async () => {
    const result = await provider.parse('מרכז תרבותי בתל אביב', context);

    expect(result.criteria.organizationTypeIds).toEqual([
      idFor(context.organizationTypes, 'CULTURAL_INSTITUTION'),
    ]);
    expect(result.criteria.districtIds).toEqual([
      idFor(context.districts, 'TEL_AVIV'),
    ]);
  });

  it('infers a district from a city name even without the district word', async () => {
    const result = await provider.parse('בקשות תמיכה מבאר שבע', context);

    expect(result.criteria.districtIds).toEqual([
      idFor(context.districts, 'SOUTH'),
    ]);
  });

  it('does not let "החדשה ביותר" (a sort superlative) imply status=SUBMITTED', async () => {
    const result = await provider.parse(
      'הבקשה החדשה ביותר במחוז חיפה',
      context,
    );

    expect(result.criteria.statusIds).toBeUndefined();
    expect(result.criteria.sortBy).toBe(SortByOption.SubmittedDate);
    expect(result.criteria.sortDirection).toBe(SortDirection.Desc);
  });

  it('still matches the plain "שהוגשו" phrasing for SUBMITTED status', async () => {
    const result = await provider.parse(
      'בקשות תמיכה שהוגשו בתחום התרבות',
      context,
    );

    expect(result.criteria.statusIds).toEqual([
      idFor(context.statuses, 'SUBMITTED'),
    ]);
  });

  describe('relative years', () => {
    it('resolves "השנה" to the current year', async () => {
      const result = await provider.parse('בקשות תמיכה שנדחו השנה', context);
      const currentYear = new Date().getFullYear();

      expect(result.criteria.yearFrom).toBe(currentYear);
      expect(result.criteria.yearTo).toBe(currentYear);
    });

    it('resolves "שנה שעברה" to last year', async () => {
      const result = await provider.parse('בקשות תמיכה מהשנה שעברה', context);
      const currentYear = new Date().getFullYear();

      expect(result.criteria.yearFrom).toBe(currentYear - 1);
      expect(result.criteria.yearTo).toBe(currentYear - 1);
    });

    it('resolves "שנתיים האחרונות" to a two-year range ending this year', async () => {
      const result = await provider.parse(
        'ספריות בחיפה בשנתיים האחרונות',
        context,
      );
      const currentYear = new Date().getFullYear();

      expect(result.criteria.yearFrom).toBe(currentYear - 1);
      expect(result.criteria.yearTo).toBe(currentYear);
    });

    it('resolves a "בין X ל-Y" range', async () => {
      const result = await provider.parse(
        'אירועי תרבות בין 2021 ל2023',
        context,
      );

      expect(result.criteria.yearFrom).toBe(2021);
      expect(result.criteria.yearTo).toBe(2023);
    });
  });

  describe('segmentation', () => {
    it('defaults to segmenting by year when nothing is specified', async () => {
      const result = await provider.parse('בקשות תמיכה בתחום הספורט', context);
      expect(result.criteria.segmentBy).toBe(SegmentByOption.Year);
    });

    it('picks up an explicit "בחלוקה לפי מחוז" phrase', async () => {
      const result = await provider.parse(
        'בקשות תמיכה שנדחו בתחום הספריות במחוז חיפה, בחלוקה לפי סוג גוף',
        context,
      );
      expect(result.criteria.segmentBy).toBe(SegmentByOption.OrganizationType);
    });
  });

  describe('superlatives and sorting', () => {
    it('"תן לי בקשה אחת הישנה ביותר" sorts ascending by submittedDate and limits to one row', async () => {
      const result = await provider.parse(
        'תן לי בקשה אחת הישנה ביותר',
        context,
      );

      expect(result.criteria.sortBy).toBe(SortByOption.SubmittedDate);
      expect(result.criteria.sortDirection).toBe(SortDirection.Asc);
      expect(result.criteria.pageSize).toBe(1);
    });

    it('picks requestedAmount for a plain "הסכום הגבוה ביותר" phrase', async () => {
      const result = await provider.parse(
        'מה הבקשה עם הסכום המבוקש הגבוה ביותר?',
        context,
      );

      expect(result.criteria.sortBy).toBe(SortByOption.RequestedAmount);
      expect(result.criteria.sortDirection).toBe(SortDirection.Desc);
      expect(result.criteria.pageSize).toBe(1);
    });

    it('picks approvedAmount when the question says "הסכום המאושר"', async () => {
      const result = await provider.parse(
        'הבקשה עם הסכום המאושר הנמוך ביותר בתחום הספורט',
        context,
      );

      expect(result.criteria.sortBy).toBe(SortByOption.ApprovedAmount);
      expect(result.criteria.sortDirection).toBe(SortDirection.Asc);
      expect(result.criteria.pageSize).toBe(1);
    });

    it('"מיין ... מהגבוה לנמוך" sorts the whole result set instead of limiting to one row', async () => {
      const result = await provider.parse(
        'מיין את הבקשות לפי סכום מבוקש מהגבוה לנמוך בתחום התרבות',
        context,
      );

      expect(result.criteria.sortBy).toBe(SortByOption.RequestedAmount);
      expect(result.criteria.sortDirection).toBe(SortDirection.Desc);
      expect(result.criteria.pageSize).toBe(25);
    });

    it('"בקשה אחת" alone limits to one row without setting a sort column', async () => {
      const result = await provider.parse(
        'תראה לי רק בקשה אחת בתחום הספורט',
        context,
      );

      expect(result.criteria.sortBy).toBeUndefined();
      expect(result.criteria.pageSize).toBe(1);
    });
  });

  describe('confidence', () => {
    it('returns a low confidence when nothing in the text is recognized', async () => {
      const result = await provider.parse('מה שלומך היום', context);

      expect(result.confidence).toBe(0.2);
      expect(result.matchedTerms).toHaveLength(0);
      expect(result.criteria.statusIds).toBeUndefined();
      expect(result.criteria.districtIds).toBeUndefined();
    });

    it('increases with the number of matched terms, capped at 0.95', async () => {
      const result = await provider.parse(
        'בקשות תמיכה שאושרו לעמותות בתחום הספורט במחוז חיפה בשנת 2025, בחלוקה לפי מחוז',
        context,
      );

      expect(result.matchedTerms.length).toBeGreaterThanOrEqual(5);
      expect(result.confidence).toBeLessThanOrEqual(0.95);
    });
  });
});
