# DevOps — Description Only (Not Implemented)

Per the assignment brief, this section describes the approach to DEV/TEST/PROD, CI/CD, secrets management, configuration management, and deployment strategy — **without an actual implementation**.
The relevant seams (centralized config, a swappable AI provider, the Repository Pattern) do exist in the code and are referenced below.

## Environments: DEV / TEST / PROD

| | DEV | TEST | PROD |
|---|---|---|---|
| Database | Local SQLite (`data/support-system.sqlite`) | Temporary SQLite/Postgres, rebuilt from scratch on every CI run | Managed PostgreSQL (government cloud) |
| `AI_PROVIDER` | `rule-based` | `rule-based` (deterministic, for regression testing) | `rule-based` or a real LLM provider, per decision |
| Logging | Console, verbose | Console, strict error level for regression checks | Centralized (see "Monitoring" below), `info`+ level |
| `synchronize` (TypeORM) | `true` | `false` — migrations only, so they get tested too | `false` — migrations only |
| CORS | `http://localhost:5173` | The CI/preview domain | Production domain only |

Moving between environments is **configuration, not code** — `configuration.ts` reads everything from environment variables with sensible defaults for DEV (see `server/.env.example`).

## Configuration Management

- Every setting flows through `AppConfig` (`server/src/config/configuration.ts`) — one type, one source of truth.
  This is the only file DEV/TEST/PROD are meant to "know about."
- In production: non-sensitive configuration (feature flags, timeouts, CORS origin) via a cloud ConfigMap / App Configuration service; sensitive values (see Secrets below) never live in the same place.
- Changing configuration in production should never require rebuilding or redeploying the code (the 12-Factor App principle).

## Secrets Management

- **Never in Git**: `.env` is in `.gitignore` in both projects; `.env.example` documents which variables exist, without real values.
- In production: a dedicated secrets service from the government cloud (Key Vault / the equivalent Secrets Manager) — database connection strings, API keys for AI providers, SSO credentials.
  The `AiQueryProvider` selected at runtime (see `nl-query.module.ts`) reads its API key (once a real provider is configured) from the Secrets Manager, not from a plain configuration file.
- Periodic rotation of sensitive secrets with zero downtime — driven by the Secrets Manager itself, not by application code.

## CI/CD (Proposed)

A basic pipeline for every Pull Request and every push to `main`:

1. **Lint + Format** — `npm run lint` (server: ESLint+Prettier; client: oxlint) — a required gate.
2. **Type-check** — `tsc --noEmit` in both projects.
3. **Test** — `npm run test` (server: Jest; core-service unit tests already exist for `QuestionBuilderService`, `RuleBasedQueryProvider`, and `SupportRequestsRepository` — e2e tests for the main endpoints would be the next addition).
4. **Build** — `npm run build` in both projects (verifies the actual build artifact, not just the TypeScript).
5. **Deploy** (`main` only, after approval) — build an image per service (server/client), push to a Container Registry, auto-deploy to TEST; PROD requires manual approval (a gate).

Suggested tooling: GitHub Actions / Azure DevOps Pipelines (depending on the actual code repository).
Running the `server/` and `client/` test stages in parallel would shorten overall pipeline time.

## Deployment Strategy

- **Containerization**: a separate Dockerfile for `server` (Node + build output) and `client` (a static build served via Nginx/CDN).
  Each service scales up/down independently.
- **Server in production**: managed PostgreSQL (not SQLite — see README "Database Design"), multiple instances behind a load balancer, `synchronize: false` + managed migrations (`typeorm migration:run` as an explicit deployment step, before the new version goes live).
- **Client**: a static build (`npm run build`) served from a CDN/Static Web App — no Node server of its own required.
- **Rollback**: every migration is written with a matching `down()`; the previous version's build artifact (image) stays available for immediate rollback.
- **Blue/Green or Canary** deployments for sensitive production upgrades, particularly around schema changes.

## Monitoring

- Structured (JSON) logging from `LoggingInterceptor`/`AllExceptionsFilter` shipped to a centralized platform (ELK / the government cloud's logging service) — not just the console, as in DEV.
- Health/readiness endpoints (`GET /api/health` already exists; a separate readiness check that verifies an actual DB connection) wired into the load balancer / Kubernetes probes.
- Alerting on abnormal error rates/latency; APM for distributed trace tracking.
