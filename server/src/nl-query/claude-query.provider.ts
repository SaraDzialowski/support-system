import Anthropic from '@anthropic-ai/sdk';
import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from '../config/configuration';
import { LookupItemDto } from '../lookups/dto/lookup-item.dto';
import { SegmentByOption } from '../support-requests/dto/search-criteria.dto';
import {
  AiQueryProvider,
  ParsedQueryResult,
  ProviderContext,
} from './ai-query-provider.interface';

/** Shape Claude is constrained to return via output_config.format (json_schema). */
interface ClaudeParsedShape {
  districtCodes: string[];
  organizationTypeCodes: string[];
  supportDomainCodes: string[];
  statusCodes: string[];
  yearFrom: number | null;
  yearTo: number | null;
  segmentBy: string | null;
  confidence: number;
  matchedTerms: string[];
}

const SEGMENT_BY_VALUES = Object.values(SegmentByOption);

function codesArraySchema(items: LookupItemDto[]) {
  const codes = items.map((item) => item.code);
  return {
    type: 'array',
    items:
      codes.length > 0 ? { type: 'string', enum: codes } : { type: 'string' },
  };
}

function buildOutputSchema(context: ProviderContext) {
  return {
    type: 'object',
    properties: {
      districtCodes: codesArraySchema(context.districts),
      organizationTypeCodes: codesArraySchema(context.organizationTypes),
      supportDomainCodes: codesArraySchema(context.supportDomains),
      statusCodes: codesArraySchema(context.statuses),
      yearFrom: { type: ['integer', 'null'] },
      yearTo: { type: ['integer', 'null'] },
      segmentBy: {
        type: ['string', 'null'],
        enum: [...SEGMENT_BY_VALUES, null],
      },
      confidence: { type: 'number' },
      matchedTerms: { type: 'array', items: { type: 'string' } },
    },
    required: [
      'districtCodes',
      'organizationTypeCodes',
      'supportDomainCodes',
      'statusCodes',
      'yearFrom',
      'yearTo',
      'segmentBy',
      'confidence',
      'matchedTerms',
    ],
    additionalProperties: false,
  };
}

function buildSystemPrompt(context: ProviderContext): string {
  const listLine = (label: string, items: LookupItemDto[]) =>
    `${label}: ${items.map((item) => `${item.code}=${item.name}`).join(', ') || '(אין אפשרויות זמינות)'}`;

  return [
    'את/ה מנוע שמפרש שאלות חופשיות בעברית שכותבים עובדי משרד ממשלתי לגבי בקשות תמיכה, ומתרגם אותן לקריטריוני חיפוש מובנים.',
    'הערכים האפשריים לכל שדה (code=name):',
    listLine('districtCodes', context.districts),
    listLine('organizationTypeCodes', context.organizationTypes),
    listLine('supportDomainCodes', context.supportDomains),
    listLine('statusCodes', context.statuses),
    '',
    'הנחיות:',
    '- בחר/י רק קודים מהרשימות לעיל, ורק כאלה שהשאלה אכן מתייחסת אליהם במפורש או במשתמע ברור.',
    '- yearFrom/yearTo: שנה בודדת -> שני השדות שווים לאותה שנה. טווח שנים -> תחילתו וסופו. אין אזכור שנה -> null בשניהם.',
    '- segmentBy: אם השאלה מבקשת "בחלוקה לפי X" בחר/י את הערך המתאים (year / district / supportDomain / organizationType / status), אחרת null.',
    '- confidence: מספר בין 0 ל-1 שמשקף עד כמה השאלה ברורה ועד כמה את/ה בטוח/ה בפרשנות. שאלה מעורפלת או לא קשורה -> ערך נמוך.',
    '- matchedTerms: המילים או הביטויים המדויקים מתוך השאלה שהובילו לכל קריטריון שנבחר (לשקיפות מול המשתמש).',
    '- אם השאלה אינה קשורה כלל לחיפוש בקשות תמיכה, החזר/י את כל השדות ריקים/null עם confidence נמוך (0 עד 0.2).',
  ].join('\n');
}

function resolveIds(codes: string[], items: LookupItemDto[]): string[] {
  const ids: string[] = [];
  for (const code of codes) {
    const match = items.find((item) => item.code === code);
    if (match) ids.push(match.id);
  }
  return ids;
}

/**
 * Real LLM-backed implementation of AiQueryProvider, using the Anthropic API's
 * structured outputs (output_config.format) so Claude's response is guaranteed
 * to match ClaudeParsedShape — no free-form JSON parsing risk. Claude picks
 * lookup `code`s (not UUIDs) from the office's actual options; codes are
 * resolved to real ids locally. Selected via AI_PROVIDER=claude (see
 * NlQueryModule) — swapping back to RuleBasedQueryProvider is a config change.
 */
@Injectable()
export class ClaudeQueryProvider implements AiQueryProvider {
  readonly name = 'claude';
  private readonly logger = new Logger(ClaudeQueryProvider.name);
  private readonly apiKey: string | undefined;
  private readonly model: string;
  private client: Anthropic | undefined;

  constructor(config: ConfigService<AppConfig, true>) {
    // Reads config only — must not throw here. Nest instantiates every
    // provider listed in NlQueryModule eagerly regardless of which one
    // AI_PROVIDER actually selects, so a hard failure in the constructor
    // would break the default rule-based path for anyone without the key set.
    this.apiKey = config.get('ai.anthropicApiKey', { infer: true });
    this.model = config.get('ai.anthropicModel', { infer: true });
  }

  private getClient(): Anthropic {
    if (!this.apiKey) {
      throw new InternalServerErrorException(
        'AI_PROVIDER=claude מוגדר אך ANTHROPIC_API_KEY חסר בקובץ .env של השרת.',
      );
    }
    this.client ??= new Anthropic({ apiKey: this.apiKey });
    return this.client;
  }

  async parse(
    text: string,
    context: ProviderContext,
  ): Promise<ParsedQueryResult> {
    const client = this.getClient();

    let response: Anthropic.Message;
    try {
      response = await client.messages.create({
        model: this.model,
        max_tokens: 1024,
        system: buildSystemPrompt(context),
        messages: [{ role: 'user', content: text }],
        output_config: {
          format: { type: 'json_schema', schema: buildOutputSchema(context) },
        },
      });
    } catch (error) {
      this.logger.error('Anthropic API call failed for NL query parse', error);
      throw new InternalServerErrorException(
        'קריאה למנוע ה-AI נכשלה. נסו שוב או פנו למנהל המערכת.',
      );
    }

    const textBlock = response.content.find(
      (block): block is Anthropic.TextBlock => block.type === 'text',
    );
    if (!textBlock) {
      throw new InternalServerErrorException(
        'מנוע ה-AI לא החזיר תשובה תקינה עבור השאלה.',
      );
    }

    const parsed = JSON.parse(textBlock.text) as ClaudeParsedShape;

    const districtIds = resolveIds(parsed.districtCodes, context.districts);
    const organizationTypeIds = resolveIds(
      parsed.organizationTypeCodes,
      context.organizationTypes,
    );
    const supportDomainIds = resolveIds(
      parsed.supportDomainCodes,
      context.supportDomains,
    );
    const statusIds = resolveIds(parsed.statusCodes, context.statuses);

    const segmentBy = SEGMENT_BY_VALUES.includes(
      parsed.segmentBy as SegmentByOption,
    )
      ? (parsed.segmentBy as SegmentByOption)
      : SegmentByOption.Year;

    return {
      criteria: {
        districtIds: districtIds.length ? districtIds : undefined,
        organizationTypeIds: organizationTypeIds.length
          ? organizationTypeIds
          : undefined,
        supportDomainIds: supportDomainIds.length
          ? supportDomainIds
          : undefined,
        statusIds: statusIds.length ? statusIds : undefined,
        yearFrom: parsed.yearFrom ?? undefined,
        yearTo: parsed.yearTo ?? undefined,
        segmentBy,
        page: 1,
        pageSize: 25,
      },
      confidence: Math.min(1, Math.max(0, parsed.confidence)),
      matchedTerms: parsed.matchedTerms,
    };
  }
}
