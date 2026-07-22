import { LookupItemDto } from '../lookups/dto/lookup-item.dto';
import {
  SegmentByOption,
  SortByOption,
  SortDirection,
} from './dto/search-criteria.dto';
import {
  QuestionBuilderService,
  ResolvedCriteria,
} from './question-builder.service';

function lookup(code: string, name: string): LookupItemDto {
  return { id: `id-${code}`, code, name };
}

/** Every optional field defaults to "not set", so each test only overrides what it cares about. */
function baseCriteria(
  overrides: Partial<ResolvedCriteria> = {},
): ResolvedCriteria {
  return {
    statuses: [],
    supportDomains: [],
    organizationTypes: [],
    districts: [],
    ...overrides,
  };
}

describe('QuestionBuilderService', () => {
  let service: QuestionBuilderService;

  beforeEach(() => {
    service = new QuestionBuilderService();
  });

  it('builds the base sentence with no filters at all', () => {
    expect(service.build(baseCriteria())).toBe('הצג את כלל בקשות התמיכה.');
  });

  it('matches the exact spec example sentence', () => {
    const question = service.build(
      baseCriteria({
        statuses: [lookup('APPROVED', 'אושרה')],
        supportDomains: [lookup('CULTURE', 'תרבות')],
        districts: [lookup('NORTH', 'צפון')],
        yearFrom: 2023,
        yearTo: 2025,
        segmentBy: SegmentByOption.Year,
      }),
    );

    expect(question).toBe(
      'הצג את כלל בקשות התמיכה שאושרו בתחום תרבות במחוז צפון בשנים 2023–2025, בחלוקה לפי שנה.',
    );
  });

  it('joins multiple statuses/domains with "או"', () => {
    const question = service.build(
      baseCriteria({
        statuses: [lookup('APPROVED', 'אושרה'), lookup('REJECTED', 'נדחתה')],
        supportDomains: [lookup('SPORT', 'ספורט'), lookup('CULTURE', 'תרבות')],
      }),
    );

    expect(question).toContain('שאושרו או שנדחו');
    expect(question).toContain('בתחום ספורט או תרבות');
  });

  it('falls back to "בסטטוס X" for a status code with no dedicated verb', () => {
    const question = service.build(
      baseCriteria({ statuses: [lookup('ON_HOLD', 'מוקפאת')] }),
    );

    expect(question).toContain('בסטטוס מוקפאת');
  });

  describe('year clause', () => {
    it('renders a single year', () => {
      const question = service.build(
        baseCriteria({ yearFrom: 2024, yearTo: 2024 }),
      );
      expect(question).toContain('בשנת 2024');
    });

    it('renders an open-ended "from" year', () => {
      const question = service.build(baseCriteria({ yearFrom: 2022 }));
      expect(question).toContain('משנת 2022 ואילך');
    });

    it('renders an open-ended "to" year', () => {
      const question = service.build(baseCriteria({ yearTo: 2022 }));
      expect(question).toContain('עד שנת 2022');
    });
  });

  it('appends the segmentation clause when segmentBy is set', () => {
    const question = service.build(
      baseCriteria({ segmentBy: SegmentByOption.District }),
    );
    expect(question).toBe('הצג את כלל בקשות התמיכה, בחלוקה לפי מחוז.');
  });

  describe('superlative single-row questions', () => {
    it('phrases "oldest" as a single-row question, not a sort-all clause', () => {
      const question = service.build(
        baseCriteria({
          sortBy: SortByOption.SubmittedDate,
          sortDirection: SortDirection.Asc,
          pageSize: 1,
        }),
      );

      expect(question).toBe('הצג את בקשת התמיכה הישנה ביותר (לפי תאריך הגשה).');
    });

    it('phrases "highest requested amount" and still applies other filters', () => {
      const question = service.build(
        baseCriteria({
          supportDomains: [lookup('SPORT', 'ספורט')],
          sortBy: SortByOption.RequestedAmount,
          sortDirection: SortDirection.Desc,
          pageSize: 1,
        }),
      );

      expect(question).toBe(
        'הצג את בקשת התמיכה בעלת הסכום המבוקש הגבוה ביותר בתחום ספורט.',
      );
    });
  });

  describe('sort-all (not single-row) questions', () => {
    it('appends a "ממוין" clause instead of rewriting the opening sentence', () => {
      const question = service.build(
        baseCriteria({
          supportDomains: [lookup('CULTURE', 'תרבות')],
          sortBy: SortByOption.RequestedAmount,
          sortDirection: SortDirection.Desc,
          pageSize: 25,
        }),
      );

      expect(question).toBe(
        'הצג את כלל בקשות התמיכה בתחום תרבות, ממוין לפי סכום מבוקש, מהגבוה לנמוך.',
      );
    });

    it('does not treat pageSize=1 without a sortBy as a superlative question', () => {
      const question = service.build(baseCriteria({ pageSize: 1 }));
      expect(question).toBe('הצג את כלל בקשות התמיכה.');
    });
  });
});
