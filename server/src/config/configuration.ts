/**
 * Central typed config, sourced from environment variables.
 * This is the one file that changes between DEV/TEST/PROD — see README "ניהול קונפיגורציה".
 */
export interface AppConfig {
  env: string;
  port: number;
  database: {
    path: string;
  };
  ai: {
    /** Which NL-query provider to use. Swapping providers is a config change, not a code change. */
    provider: 'rule-based' | 'mock' | 'openai' | 'claude';
    /** Required when provider is 'claude'. */
    anthropicApiKey?: string;
    /** Model id passed to the Anthropic API when provider is 'claude'. */
    anthropicModel: string;
  };
  corsOrigin: string;
}

export default (): AppConfig => ({
  env: process.env.NODE_ENV ?? 'development',
  port: parseInt(process.env.PORT ?? '3000', 10),
  database: {
    path: process.env.DATABASE_PATH ?? 'data/support-system.sqlite',
  },
  ai: {
    provider:
      (process.env.AI_PROVIDER as AppConfig['ai']['provider']) ?? 'rule-based',
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    anthropicModel: process.env.ANTHROPIC_MODEL ?? 'claude-opus-4-8',
  },
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
});
