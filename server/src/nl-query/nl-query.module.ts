import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuditModule } from '../audit/audit.module';
import { AppConfig } from '../config/configuration';
import { LookupsModule } from '../lookups/lookups.module';
import { SupportRequestsModule } from '../support-requests/support-requests.module';
import {
  AI_QUERY_PROVIDER,
  AiQueryProvider,
} from './ai-query-provider.interface';
import { ClaudeQueryProvider } from './claude-query.provider';
import { NlQueryController } from './nl-query.controller';
import { NlQueryService } from './nl-query.service';
import { RuleBasedQueryProvider } from './rule-based-query.provider';

@Module({
  imports: [LookupsModule, SupportRequestsModule, AuditModule],
  controllers: [NlQueryController],
  providers: [
    RuleBasedQueryProvider,
    ClaudeQueryProvider,
    NlQueryService,
    {
      // The one place the NL-query backend is chosen — add a class
      // implementing AiQueryProvider, add a case below, flip AI_PROVIDER in
      // .env. Nothing else in the app changes (see AiQueryProvider doc).
      provide: AI_QUERY_PROVIDER,
      useFactory: (
        config: ConfigService<AppConfig, true>,
        ruleBased: RuleBasedQueryProvider,
        claude: ClaudeQueryProvider,
      ): AiQueryProvider => {
        const providerName = config.get('ai.provider', { infer: true });
        switch (providerName) {
          case 'claude':
            return claude;
          case 'rule-based':
          default:
            return ruleBased;
        }
      },
      inject: [ConfigService, RuleBasedQueryProvider, ClaudeQueryProvider],
    },
  ],
})
export class NlQueryModule {}
