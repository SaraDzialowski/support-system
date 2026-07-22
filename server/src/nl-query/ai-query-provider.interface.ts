import { LookupItemDto } from '../lookups/dto/lookup-item.dto';
import { SearchCriteriaDto } from '../support-requests/dto/search-criteria.dto';

export interface ProviderContext {
  governmentOfficeId: string;
  districts: LookupItemDto[];
  organizationTypes: LookupItemDto[];
  statuses: LookupItemDto[];
  supportDomains: LookupItemDto[];
}

export interface ParsedQueryResult {
  criteria: SearchCriteriaDto;
  /** 0–1 — how much of the text the provider recognized. Shown to the user so they can judge whether to trust the interpretation before running it. */
  confidence: number;
  /** Hebrew terms the provider matched to a filter — rendered as chips in the interpretation preview. */
  matchedTerms: string[];
}

/**
 * The seam the whole free-text query feature is built behind. Today the only
 * implementation is RuleBasedQueryProvider; swapping in a real LLM (OpenAI,
 * Claude) later means adding one class that implements this interface and
 * one line in NlQueryModule's provider factory — nothing in the controller,
 * service, or client changes (see docs/planning-answers.md, שאלה 6).
 */
export interface AiQueryProvider {
  readonly name: string;
  parse(text: string, context: ProviderContext): Promise<ParsedQueryResult>;
}

export const AI_QUERY_PROVIDER = Symbol('AI_QUERY_PROVIDER');
