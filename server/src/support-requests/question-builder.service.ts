import { Injectable } from '@nestjs/common';
import { LookupItemDto } from '../lookups/dto/lookup-item.dto';
import {
  SegmentByOption,
  SortByOption,
  SortDirection,
} from './dto/search-criteria.dto';

export interface ResolvedCriteria {
  statuses: LookupItemDto[];
  supportDomains: LookupItemDto[];
  organizationTypes: LookupItemDto[];
  districts: LookupItemDto[];
  yearFrom?: number;
  yearTo?: number;
  segmentBy?: SegmentByOption;
  sortBy?: SortByOption;
  sortDirection?: SortDirection;
  pageSize?: number;
}

/** Phrasing for "give me the single oldest/highest-amount request" style questions — {noun} slots in the "בקשה"/"בקשות" agreement the caller already picked. */
const SUPERLATIVE_PHRASE: Record<
  SortByOption,
  Record<SortDirection, string>
> = {
  [SortByOption.SubmittedDate]: {
    [SortDirection.Asc]: 'הישנה ביותר (לפי תאריך הגשה)',
    [SortDirection.Desc]: 'החדשה ביותר (לפי תאריך הגשה)',
  },
  [SortByOption.DecisionDate]: {
    [SortDirection.Asc]: 'עם תאריך ההכרעה המוקדם ביותר',
    [SortDirection.Desc]: 'עם תאריך ההכרעה המאוחר ביותר',
  },
  [SortByOption.RequestedAmount]: {
    [SortDirection.Asc]: 'בעלת הסכום המבוקש הנמוך ביותר',
    [SortDirection.Desc]: 'בעלת הסכום המבוקש הגבוה ביותר',
  },
  [SortByOption.ApprovedAmount]: {
    [SortDirection.Asc]: 'בעלת הסכום המאושר הנמוך ביותר',
    [SortDirection.Desc]: 'בעלת הסכום המאושר הגבוה ביותר',
  },
  [SortByOption.SupportYear]: {
    [SortDirection.Asc]: 'מהשנה המוקדמת ביותר',
    [SortDirection.Desc]: 'מהשנה המאוחרת ביותר',
  },
};

/** Sort-only clause (no single-row limit) for "מיין לפי X" style questions. */
const SORT_ONLY_PHRASE: Record<SortByOption, Record<SortDirection, string>> = {
  [SortByOption.SubmittedDate]: {
    [SortDirection.Asc]: 'מהישנה לחדשה',
    [SortDirection.Desc]: 'מהחדשה לישנה',
  },
  [SortByOption.DecisionDate]: {
    [SortDirection.Asc]: 'לפי תאריך הכרעה, מהמוקדם למאוחר',
    [SortDirection.Desc]: 'לפי תאריך הכרעה, מהמאוחר למוקדם',
  },
  [SortByOption.RequestedAmount]: {
    [SortDirection.Asc]: 'לפי סכום מבוקש, מהנמוך לגבוה',
    [SortDirection.Desc]: 'לפי סכום מבוקש, מהגבוה לנמוך',
  },
  [SortByOption.ApprovedAmount]: {
    [SortDirection.Asc]: 'לפי סכום מאושר, מהנמוך לגבוה',
    [SortDirection.Desc]: 'לפי סכום מאושר, מהגבוה לנמוך',
  },
  [SortByOption.SupportYear]: {
    [SortDirection.Asc]: 'לפי שנה, מהמוקדמת למאוחרת',
    [SortDirection.Desc]: 'לפי שנה, מהמאוחרת למוקדמת',
  },
};

/** Status codes are data-driven (see RequestStatus entity), so this map only
 * makes the phrasing read naturally for the statuses seeded today — an
 * unmapped future status code still produces a grammatically valid sentence
 * via the "בסטטוס X" fallback. */
const STATUS_VERB: Record<string, string> = {
  SUBMITTED: 'שהוגשו',
  UNDER_REVIEW: 'שנמצאות בבדיקה',
  APPROVED: 'שאושרו',
  REJECTED: 'שנדחו',
};

const SEGMENT_LABEL: Record<SegmentByOption, string> = {
  [SegmentByOption.Year]: 'שנה',
  [SegmentByOption.District]: 'מחוז',
  [SegmentByOption.SupportDomain]: 'תחום תמיכה',
  [SegmentByOption.OrganizationType]: 'סוג גוף',
  [SegmentByOption.Status]: 'סטטוס',
};

/**
 * Turns structured filter criteria into the Hebrew "שאלה קריאה" required by
 * the spec — e.g. "הצג את כלל בקשות התמיכה שאושרו בתחום התרבות במחוז צפון
 * בשנים 2023–2025, בחלוקה לפי שנה." Shared by both the filter-form search
 * and the NL-query preview so the two flows always describe a query the
 * same way.
 */
@Injectable()
export class QuestionBuilderService {
  build(resolved: ResolvedCriteria): string {
    const isSingleRow = resolved.pageSize === 1 && !!resolved.sortBy;
    const sortDirection = resolved.sortDirection ?? SortDirection.Desc;

    const clauses: string[] = [
      isSingleRow
        ? `הצג את בקשת התמיכה ${SUPERLATIVE_PHRASE[resolved.sortBy!][sortDirection]}`
        : 'הצג את כלל בקשות התמיכה',
    ];

    if (resolved.statuses.length) {
      clauses.push(
        this.joinWithOr(
          resolved.statuses.map(
            (s) => STATUS_VERB[s.code] ?? `בסטטוס ${s.name}`,
          ),
        ),
      );
    }
    if (resolved.supportDomains.length) {
      clauses.push(`בתחום ${this.joinNames(resolved.supportDomains)}`);
    }
    if (resolved.organizationTypes.length) {
      clauses.push(`מסוג ${this.joinNames(resolved.organizationTypes)}`);
    }
    if (resolved.districts.length) {
      clauses.push(`במחוז ${this.joinNames(resolved.districts)}`);
    }

    const yearClause = this.yearClause(resolved.yearFrom, resolved.yearTo);
    if (yearClause) clauses.push(yearClause);

    let question = clauses.join(' ') + '.';
    if (resolved.segmentBy) {
      question = `${question.slice(0, -1)}, בחלוקה לפי ${SEGMENT_LABEL[resolved.segmentBy]}.`;
    }
    if (!isSingleRow && resolved.sortBy) {
      question = `${question.slice(0, -1)}, ממוין ${SORT_ONLY_PHRASE[resolved.sortBy][sortDirection]}.`;
    }
    return question;
  }

  private joinNames(items: LookupItemDto[]): string {
    return this.joinWithOr(items.map((i) => i.name));
  }

  private joinWithOr(parts: string[]): string {
    return parts.join(' או ');
  }

  private yearClause(yearFrom?: number, yearTo?: number): string {
    if (yearFrom != null && yearTo != null && yearFrom !== yearTo) {
      return `בשנים ${yearFrom}–${yearTo}`;
    }
    if (yearFrom != null && yearTo != null) {
      return `בשנת ${yearFrom}`;
    }
    if (yearFrom != null) {
      return `משנת ${yearFrom} ואילך`;
    }
    if (yearTo != null) {
      return `עד שנת ${yearTo}`;
    }
    return '';
  }
}
