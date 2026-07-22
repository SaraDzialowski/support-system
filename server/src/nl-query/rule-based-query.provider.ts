import { Injectable } from '@nestjs/common';
import { DISTRICT_CITIES } from '../database/seed/reference-data';
import { LookupItemDto } from '../lookups/dto/lookup-item.dto';
import {
  SegmentByOption,
  SortByOption,
  SortDirection,
} from '../support-requests/dto/search-criteria.dto';
import {
  AiQueryProvider,
  ParsedQueryResult,
  ProviderContext,
} from './ai-query-provider.interface';

/**
 * Keyword patterns keyed by the lookup `code` seeded for this office. Hebrew
 * words carry prefixes (ל/ב/ה/ו/כ/מ/ש) glued to the root with no separator
 * and JS `\b` doesn't recognize Hebrew letters as word characters, so these
 * are plain substring patterns on word roots rather than whole-word matches.
 * Each code lists several synonyms/phrasings so more ways of asking the same
 * thing get recognized, not just the exact lookup name.
 */
const STATUS_KEYWORDS: Record<string, RegExp> = {
  // "חדש" ("new") is deliberately excluded — it collides with "החדשה ביותר"
  // (the newest one, a sort superlative), which must not also imply status=SUBMITTED.
  SUBMITTED: /הוג(?:ש|שה|שו)|הגיש|הגשה/,
  UNDER_REVIEW: /בבדיקה|נבדק|בבחינה|בטיפול|בהליך בדיקה/,
  APPROVED: /אושר|מאושר|אישור|התקבל(?:ה|ו)?/,
  REJECTED: /נדח|דחי|דחו|סירוב|לא אושר/,
};

const DOMAIN_KEYWORDS: Record<string, RegExp> = {
  CULTURE: /(?<!אירועי )תרבות(?!יי?ם)/,
  SPORT: /ספורט/,
  MUSEUMS: /מוזיאונ|מוזיאון/,
  LIBRARIES: /ספרי(?:ה|ות|יה|יות)/,
  CULTURAL_EVENTS: /אירועי תרבות|פסטיבל|פסטיבלים/,
};

const ORGANIZATION_TYPE_KEYWORDS: Record<string, RegExp> = {
  NPO: /עמות/,
  LOCAL_AUTHORITY:
    /רשויות? מקומיות?|עיריי?ה|עיריות|מועצה מקומית|מועצה אזורית|מועצות מקומיות|מועצות אזוריות/,
  SOCIETY: /אגוד/,
  CULTURAL_INSTITUTION:
    /מוסדות? תרבות|מרכז תרבותי|היכל תרבות(?:י)?|מרכזים תרבותיים/,
};

/** Region words. "מרכז" alone means the district, but must not fire on "מרכז תרבותי"/"מרכזים תרבותיים" (a cultural-institution phrase). */
const DISTRICT_KEYWORDS: Record<string, RegExp> = {
  NORTH: /צפון/,
  SOUTH: /דרום/,
  HAIFA: /חיפה/,
  CENTER: /מרכז(?!\s*(?:תרבותי|תרבותיים|תרבות))/,
  TEL_AVIV: /תל.?אביב/,
  JERUSALEM: /ירושלים/,
};

/**
 * City/settlement names imply a district even when the district word itself
 * isn't mentioned ("בקשות מבאר שבע" -> district דרום). Built from the same
 * seed reference data used to generate applicants, so it never drifts out of
 * sync with what's actually in the database.
 */
const CITY_DISTRICT_HINTS: [string, string][] = Object.entries(
  DISTRICT_CITIES,
).flatMap(([districtCode, cities]) =>
  cities.map((city): [string, string] => [city, districtCode]),
);

const SEGMENT_KEYWORDS: [RegExp, SegmentByOption][] = [
  [/בחלוקה לפי שנ|מפולח לפי שנ|לפי שנים/, SegmentByOption.Year],
  [/בחלוקה לפי מחוז|מפולח לפי מחוז|לפי מחוזות/, SegmentByOption.District],
  [
    /בחלוקה לפי תחום|מפולח לפי תחום|לפי תחומי תמיכה/,
    SegmentByOption.SupportDomain,
  ],
  [
    /בחלוקה לפי סוג|מפולח לפי סוג|לפי סוג הגוף|לפי סוגי גוף/,
    SegmentByOption.OrganizationType,
  ],
  [/בחלוקה לפי סטטוס|מפולח לפי סטטוס|לפי סטטוסים/, SegmentByOption.Status],
];

const YEAR_RANGE_PATTERN =
  /(\d{4})\s*(?:[-–—]|עד|ל)\s*(\d{4})|בין\s*(\d{4})\s*(?:ל|לבין)\s*(\d{4})/;
const YEAR_SINGLE_PATTERN = /(?:19|20)\d{2}/;
const LAST_YEAR_PATTERN = /שנה שעברה|אשתקד|שנה קודמת/;
const CURRENT_YEAR_PATTERN = /השנה(?!\s*(?:שעברה|הקודמת))|שנה זו|השנה הנוכחית/;
const LAST_TWO_YEARS_PATTERN = /שנתיים האחרונות|שתי השנים האחרונות/;

/**
 * Superlative / single-result phrasings — "תן לי בקשה אחת הישנה ביותר",
 * "מה הבקשה עם הסכום הגבוה ביותר", "מיין לפי סכום מבוקש מהגבוה לנמוך". These
 * map to a real ORDER BY (SortByOption/SortDirection on SearchCriteriaDto)
 * instead of just a filter, so "the oldest/newest/highest/lowest request"
 * questions return an actually-sorted, actually-limited result.
 */
const OLDEST_PATTERN =
  /הישנ(?:ה|ות|ים)? ביותר|הכי ישנ(?:ה|ות|ים)?|המוקדמת ביותר|מהישן(?:ה)? לחדש(?:ה)?/;
const NEWEST_PATTERN =
  /החדש(?:ה|ות|ים)? ביותר|הכי חדש(?:ה|ות|ים)?|העדכנית ביותר|האחרונה שהוגשה|מהחדש(?:ה)? לישן(?:ה)?/;
const HIGHEST_AMOUNT_PATTERN =
  /(?:ה)?גבוה(?:ה)? ביותר|הכי גבוה(?:ה)?|היקר(?:ה)? ביותר|הכי יקר(?:ה)?|(?:ה)?גדול(?:ה)? ביותר|הכי גדול(?:ה)?|מהגבוה(?:ה)? לנמוך(?:ה)?/;
const LOWEST_AMOUNT_PATTERN =
  /(?:ה)?נמוך(?:ה)? ביותר|הכי נמוך(?:ה)?|הזול(?:ה)? ביותר|הכי זול(?:ה)?|(?:ה)?קטנ(?:ה)? ביותר|הכי קטנ(?:ה)?|מהנמוך(?:ה)? לגבוה(?:ה)?/;
const APPROVED_AMOUNT_CONTEXT = /מאושר/;
/** Signals "sort the whole result set" rather than "give me just the single top/bottom row" — an explicit sort verb or a from-X-to-Y ordering phrase, as opposed to "the oldest"/"the highest" superlative wording. */
const SORT_ONLY_PATTERN =
  /מיין|בסדר עולה|בסדר יורד|מהישן(?:ה)? לחדש(?:ה)?|מהחדש(?:ה)? לישן(?:ה)?|מהגבוה(?:ה)? לנמוך(?:ה)?|מהנמוך(?:ה)? לגבוה(?:ה)?/;
const SINGLE_RESULT_PATTERN = /בקשה אחת|רק אחת|אחת בלבד|בקשה יחידה/;

/**
 * Deterministic keyword-based Hebrew parser — no external AI dependency, no
 * API key required. Matches lookup names/codes and years/segmentation phrases
 * directly out of the free-text question. See AiQueryProvider for how this
 * plugs into the rest of the system and how a real LLM would later replace it.
 */
@Injectable()
export class RuleBasedQueryProvider implements AiQueryProvider {
  readonly name = 'rule-based';

  parse(text: string, context: ProviderContext): Promise<ParsedQueryResult> {
    const matchedTerms: string[] = [];

    const statusIds = this.matchLookups(
      text,
      context.statuses,
      STATUS_KEYWORDS,
      matchedTerms,
    );
    const supportDomainIds = this.matchLookups(
      text,
      context.supportDomains,
      DOMAIN_KEYWORDS,
      matchedTerms,
    );
    const organizationTypeIds = this.matchLookups(
      text,
      context.organizationTypes,
      ORGANIZATION_TYPE_KEYWORDS,
      matchedTerms,
    );
    const districtIds = this.matchDistricts(
      text,
      context.districts,
      matchedTerms,
    );
    const { yearFrom, yearTo } = this.matchYears(text, matchedTerms);
    const segmentBy = this.matchSegment(text, matchedTerms);
    const { sortBy, sortDirection, pageSize } = this.matchSuperlative(
      text,
      matchedTerms,
    );

    const criteria = {
      statusIds: statusIds.length ? statusIds : undefined,
      supportDomainIds: supportDomainIds.length ? supportDomainIds : undefined,
      organizationTypeIds: organizationTypeIds.length
        ? organizationTypeIds
        : undefined,
      districtIds: districtIds.length ? districtIds : undefined,
      yearFrom,
      yearTo,
      segmentBy: segmentBy ?? SegmentByOption.Year,
      sortBy,
      sortDirection,
      page: 1,
      pageSize: pageSize ?? 25,
    };

    const confidence =
      matchedTerms.length === 0
        ? 0.2
        : Math.min(0.95, 0.5 + matchedTerms.length * 0.12);

    return Promise.resolve({ criteria, confidence, matchedTerms });
  }

  private matchLookups(
    text: string,
    lookups: LookupItemDto[],
    keywordMap: Record<string, RegExp>,
    matchedTerms: string[],
  ): string[] {
    const ids: string[] = [];
    for (const lookup of lookups) {
      const pattern = keywordMap[lookup.code];
      if (pattern?.test(text)) {
        ids.push(lookup.id);
        matchedTerms.push(lookup.name);
      }
    }
    return ids;
  }

  /** Matches district names directly, plus city/settlement names that imply a district ("בקשות מבאר שבע" -> דרום) even when the district word itself isn't said. */
  private matchDistricts(
    text: string,
    districts: LookupItemDto[],
    matchedTerms: string[],
  ): string[] {
    const ids = this.matchLookups(
      text,
      districts,
      DISTRICT_KEYWORDS,
      matchedTerms,
    );
    const matchedCodes = new Set(
      districts.filter((d) => ids.includes(d.id)).map((d) => d.code),
    );
    for (const [city, districtCode] of CITY_DISTRICT_HINTS) {
      if (matchedCodes.has(districtCode)) continue;
      if (!text.includes(city)) continue;
      const district = districts.find((d) => d.code === districtCode);
      if (!district) continue;
      ids.push(district.id);
      matchedTerms.push(city);
      matchedCodes.add(districtCode);
    }
    return ids;
  }

  private matchYears(
    text: string,
    matchedTerms: string[],
  ): { yearFrom?: number; yearTo?: number } {
    const currentYear = new Date().getFullYear();

    if (LAST_TWO_YEARS_PATTERN.test(text)) {
      matchedTerms.push(LAST_TWO_YEARS_PATTERN.exec(text)?.[0] ?? '');
      return { yearFrom: currentYear - 1, yearTo: currentYear };
    }
    if (LAST_YEAR_PATTERN.test(text)) {
      matchedTerms.push(LAST_YEAR_PATTERN.exec(text)?.[0] ?? '');
      return { yearFrom: currentYear - 1, yearTo: currentYear - 1 };
    }
    if (CURRENT_YEAR_PATTERN.test(text)) {
      matchedTerms.push(CURRENT_YEAR_PATTERN.exec(text)?.[0] ?? '');
      return { yearFrom: currentYear, yearTo: currentYear };
    }

    const rangeMatch = text.match(YEAR_RANGE_PATTERN);
    if (rangeMatch) {
      matchedTerms.push(rangeMatch[0]);
      const [, a, b, c, d] = rangeMatch;
      return a && b
        ? { yearFrom: Number(a), yearTo: Number(b) }
        : { yearFrom: Number(c), yearTo: Number(d) };
    }
    const singleMatch = text.match(YEAR_SINGLE_PATTERN);
    if (singleMatch) {
      matchedTerms.push(singleMatch[0]);
      const year = Number(singleMatch[0]);
      return { yearFrom: year, yearTo: year };
    }
    return {};
  }

  /**
   * "תן לי בקשה אחת הישנה ביותר" -> sort by submittedDate ascending, limited
   * to a single row. "מיין לפי סכום מבוקש מהגבוה לנמוך" -> same sort but over
   * the whole result set (SORT_ONLY_PATTERN), not limited to one row.
   */
  private matchSuperlative(
    text: string,
    matchedTerms: string[],
  ): {
    sortBy?: SortByOption;
    sortDirection?: SortDirection;
    pageSize?: number;
  } {
    const sortOnly = SORT_ONLY_PATTERN.test(text);
    const singleRowPageSize = sortOnly ? undefined : 1;

    if (OLDEST_PATTERN.test(text)) {
      matchedTerms.push(OLDEST_PATTERN.exec(text)?.[0] ?? '');
      return {
        sortBy: SortByOption.SubmittedDate,
        sortDirection: SortDirection.Asc,
        pageSize: singleRowPageSize,
      };
    }
    if (NEWEST_PATTERN.test(text)) {
      matchedTerms.push(NEWEST_PATTERN.exec(text)?.[0] ?? '');
      return {
        sortBy: SortByOption.SubmittedDate,
        sortDirection: SortDirection.Desc,
        pageSize: singleRowPageSize,
      };
    }
    if (HIGHEST_AMOUNT_PATTERN.test(text)) {
      matchedTerms.push(HIGHEST_AMOUNT_PATTERN.exec(text)?.[0] ?? '');
      return {
        sortBy: APPROVED_AMOUNT_CONTEXT.test(text)
          ? SortByOption.ApprovedAmount
          : SortByOption.RequestedAmount,
        sortDirection: SortDirection.Desc,
        pageSize: singleRowPageSize,
      };
    }
    if (LOWEST_AMOUNT_PATTERN.test(text)) {
      matchedTerms.push(LOWEST_AMOUNT_PATTERN.exec(text)?.[0] ?? '');
      return {
        sortBy: APPROVED_AMOUNT_CONTEXT.test(text)
          ? SortByOption.ApprovedAmount
          : SortByOption.RequestedAmount,
        sortDirection: SortDirection.Asc,
        pageSize: singleRowPageSize,
      };
    }
    if (SINGLE_RESULT_PATTERN.test(text)) {
      matchedTerms.push(SINGLE_RESULT_PATTERN.exec(text)?.[0] ?? '');
      return { pageSize: 1 };
    }
    return {};
  }

  private matchSegment(
    text: string,
    matchedTerms: string[],
  ): SegmentByOption | undefined {
    for (const [pattern, value] of SEGMENT_KEYWORDS) {
      if (pattern.test(text)) {
        matchedTerms.push(pattern.exec(text)?.[0] ?? '');
        return value;
      }
    }
    return undefined;
  }
}
