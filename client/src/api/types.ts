export interface LookupItem {
  id: string;
  code: string;
  name: string;
}

/** Mirrors the server's SegmentByOption — kept as a plain string union so it serializes identically. */
export type SegmentByOption = 'year' | 'district' | 'supportDomain' | 'organizationType' | 'status';

export const SEGMENT_OPTIONS: { value: SegmentByOption; label: string }[] = [
  { value: 'year', label: 'שנה' },
  { value: 'district', label: 'מחוז' },
  { value: 'supportDomain', label: 'תחום תמיכה' },
  { value: 'organizationType', label: 'סוג גוף' },
  { value: 'status', label: 'סטטוס' },
];

/** Mirrors the server's SortByOption/SortDirection — used by NL questions like "the oldest/highest-amount request". */
export type SortByOption = 'submittedDate' | 'decisionDate' | 'requestedAmount' | 'approvedAmount' | 'supportYear';
export type SortDirection = 'asc' | 'desc';

/** The single filter shape shared by the search form, saved queries, and the NL parser. */
export interface SearchCriteria {
  districtIds?: string[];
  organizationTypeIds?: string[];
  supportDomainIds?: string[];
  statusIds?: string[];
  yearFrom?: number;
  yearTo?: number;
  segmentBy?: SegmentByOption;
  sortBy?: SortByOption;
  sortDirection?: SortDirection;
  page?: number;
  pageSize?: number;
}

export interface SupportRequestRow {
  id: string;
  applicantName: string;
  organizationTypeName: string;
  organizationTypeCode: string;
  districtName: string;
  supportDomainName: string;
  supportDomainCode: string;
  statusName: string;
  statusCode: string;
  supportYear: number;
  title: string;
  requestedAmount: number;
  approvedAmount: number | null;
  submittedDate: string;
  decisionDate: string | null;
}

export interface ChartBucket {
  key: string;
  label: string;
  count: number;
  totalRequestedAmount: number;
  totalApprovedAmount: number;
}

export interface SearchResult {
  question: string;
  total: number;
  page: number;
  pageSize: number;
  rows: SupportRequestRow[];
  chart: {
    segmentBy: SegmentByOption;
    buckets: ChartBucket[];
  };
}

export interface SavedQuery {
  id: string;
  name: string;
  description: string | null;
  filterCriteria: SearchCriteria;
  generatedQuestion: string;
  sourceNlText: string | null;
  createdAt: string;
  updatedAt: string;
  lastRunAt: string | null;
}

export interface NlQueryResult {
  criteria: SearchCriteria;
  question: string;
  confidence: number;
  matchedTerms: string[];
  providerName: string;
}
