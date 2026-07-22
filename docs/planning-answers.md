# Planning Questions — Answers

Answers to the eight architecture/planning questions from the exam brief.
Each question is quoted verbatim in Hebrew (as given), followed by an English answer.
Where relevant, each answer distinguishes between what is **actually implemented** in this POC (with a pointer to the exact file) and what the direction **would be in a real production project**, beyond this exercise's scope.

## 1. Adding new support types without a structural code change

> כיצד תאפשר הוספת סוגי תמיכה חדשים ללא שינוי מהותי בקוד?

**Implemented today**: support domains (`support_domains`) are a data-driven lookup table, not a hardcoded enum — see `server/src/database/entities/support-domain.entity.ts`.
Adding a new domain is a new row (`code` + `name` + `sortOrder`, scoped to a `governmentOfficeId`) — no code change, no migration.
The client has no hardcoded knowledge of the domain list: the filter form is populated dynamically from `GET /lookups/support-domains`, so a new domain automatically appears everywhere (filtering, table, chart, question phrasing).
If a new domain needs unique fields (e.g. a "league level" field for sport), the `extra_attributes` JSON column on `SupportRequest` is a ready-made seam — additional fields are stored there with no migration, and a domain-specific UI can read/write it when needed.

The one place that stays genuinely code-adjacent is the NL parser's keyword mapping (`DOMAIN_KEYWORDS` in `rule-based-query.provider.ts`) — currently a fixed `Record` in one file.
In a larger project, I would move this into a `keyword_mappings` table (code ↔ phrases) as well, so this aspect is also data, not code.

## 2. Adding a new government ministry to the system

> כיצד תאפשר הוספת משרד ממשלתי נוסף המשתמש במערכת?

**Implemented today**: `GovernmentOffice` is the tenant root — every dependent entity (`SupportDomain`, `SupportRequest`, `SavedQuery`, `ApplicationUser`) carries a `governmentOfficeId`, and every search query already filters by it (see `SupportRequestsRepository.baseQuery`).
Onboarding a new ministry means: one row in `government_offices`, plus its own set of support domains (which can be entirely different from another ministry's), plus `ApplicationUser` records associated with it.

**What's missing to make this work "live"** (beyond the data model): `OfficeContextService` currently resolves a single office at startup (matched to this single-ministry POC).
In a real multi-tenant deployment, this would be replaced by resolving the office **from the actual authenticated user** (a JWT claim / subdomain / header) rather than a global context — a fully isolated change to `CurrentUserMiddleware`, since the rest of the system already reads `governmentOfficeId` exclusively from the active `CurrentUser`, never from anywhere else.

## 3. Managing permissions across different organizations

> כיצד תנהל הרשאות בין גופים שונים?

**Today**: `ApplicationUser.role` is a fixed enum (ministry employee / committee member / accountant / system admin) — deliberately kept as an enum, unlike the Lookups, because permission logic needs to branch on it at compile time.
The role picker in the AppBar demonstrates the mechanism, but **no enforcement exists yet** — every role currently sees the same data.

**What I would build next**: a combined RBAC + ABAC model.
RBAC at the endpoint level (a NestJS `Guard` + `@Roles()` decorator — e.g. only `ADMIN`/`ACCOUNTANT` can view aggregated `approvedAmount` figures in a financial report).
ABAC at the row level — e.g. a committee member is associated with specific support domains (a `committee_member_domains` join table) and only sees requests within their domain; an external body (an organization submitting its own requests) would need an entirely separate user type ("Applicant Portal User") hard-filtered by its own `applicantId` — not the same permission model as an internal ministry employee.
I would centralize this logic in a dedicated policy layer (e.g. using a library like CASL) rather than scattering `if (user.role === ...)` checks across controllers.

## 4. Handling heavy/expensive queries

> כיצד תתמודד עם שאילתות כבדות?

**Already in place**: real pagination (`page`/`pageSize` on `SearchCriteriaDto`, translated to `skip`/`take` in the repository), and indexes covering every filter dimension in the search form — composite indexes on `support_requests` for the columns it carries directly (`governmentOfficeId+supportYear`, `+statusId`, `+supportDomainId`), plus indexes on `applicants.districtId` and `applicants.organizationTypeId` for the two filters that only reach `support_requests` through that join, so no filter in the form silently falls back to an unindexed scan.

**At production scale**: (1) a caching layer (Redis) for frequent aggregation results with a short TTL; (2) separating analytical load from OLTP traffic — heavy reports/BI against a read replica or a dedicated data warehouse, so day-to-day operational queries aren't blocked behind a heavy annual report; (3) explicit UX guardrails (a maximum year range, a warning before running an overly broad query); (4) for very large exports/reports, an asynchronous job (a work queue) with a completion notification instead of a blocking HTTP request; (5) real performance measurement (`EXPLAIN ANALYZE`) before migrating to PostgreSQL in production, with indexes tuned to actual query patterns rather than what looks reasonable in advance.

## 5. Preventing repeated execution of the same queries

> כיצד תמנע הרצה חוזרת של אותן שאילתות?

**Already in place**: saved queries (`SavedQuery`) eliminate rebuilding the same criteria repeatedly — `POST /saved-queries/:id/run` executes the stored criteria and updates `lastRunAt`, so a user who repeats the same weekly question doesn't reconstruct it from scratch every time.
The live question preview (on the search form) is debounced (300ms) to avoid firing a network request on every keystroke.

**At production scale**: (1) a layered cache (Redis) keyed on a hash of `SearchCriteriaDto` + `governmentOfficeId`, with a short TTL (2–5 minutes) — two identical requests within that window are served from cache instead of hitting the database again; (2) de-duplication at the HTTP client level for identical concurrent requests (`react-query` already does this automatically for `useQuery`, but `useMutation` — like the search call used here — needs explicit handling for the same protection); (3) analysis of `audit_logs` to detect abnormal repeated-execution patterns (a possible signal of scraping or a client-side bug).

## 6. Supporting multiple AI providers

> כיצד תאפשר תמיכה במספר ספקי AI?

**Implemented today**: the `AiQueryProvider` interface (`server/src/nl-query/ai-query-provider.interface.ts`) is the single contract the rest of the system depends on.
Two implementations exist: `RuleBasedQueryProvider` (keyword/regex-based, the active default, no external dependency) and `ClaudeQueryProvider` (a real integration with the Anthropic API using structured outputs, so its response is guaranteed to match the expected schema).
The active choice is made in a provider factory in `NlQueryModule`, keyed on the `AI_PROVIDER` config value — switching providers is a config change, not a code change, and touches no controller, service, or client code.

**Future extension**: supporting several providers simultaneously with a fallback (attempt an LLM call with a timeout, fall back to the rule-based parser on failure/no network/no API key); or A/B testing between providers via a feature flag/header, to compare interpretation quality before fully committing to a switch.

## 7. Monitoring and troubleshooting the system

> כיצד תבצע ניטור וחקירת תקלות במערכת?

**Already in place, three complementary layers**: `LoggingInterceptor` (`common/interceptors/`) logs method/path/status-code/duration for every HTTP request; `AllExceptionsFilter` (`common/filters/`) normalizes the error response format (consistent JSON to the client, plus a `Logger.error` call with a stack trace for every 5xx) so no error is ever silent; `AuditService` records every meaningful business action (search, NL-query parse, saved-query create/update/delete/re-run) with the acting user and request details.
Together, these three answer "who did what, when, how long it took, and whether it failed."
A `GET /api/health` endpoint also exists for basic availability checks.

**At production scale**: shipping the structured (JSON) logs to a centralized platform (ELK / Azure Monitor / Cloud Logging, depending on the chosen government cloud); an APM tool (Application Insights / New Relic) for latency and distributed-trace tracking; a `correlation-id` propagated through every request to follow a single flow across layers; alerting on abnormal error rates/latency (Grafana+Prometheus or an equivalent managed service); separate readiness/liveness probes (checking an actual DB connection, not just "the process is alive").

## 8. Which cross-cutting infrastructure would you build first

> אילו תשתיות רוחביות היית בונה כבר בשלב הראשון של הפרויקט?

In priority order, before writing any domain-specific business logic:

1. **A data-driven domain model + the Repository Pattern** — so future extension (new domains, new ministries) never requires a code change.
   Everything else is built on top of this foundation.
2. **Unified logging + error handling** (a global filter + interceptor) — so every error is visible and investigable the same way from day one, instead of relying on remembering to add `try/catch` in every endpoint.
3. **An audit log** — a baseline requirement for a government system; very difficult to retrofit once the system is already in production with unrecorded actions in its history.
4. **Centralized configuration + secrets management** (`configuration.ts` as the foundation, with a Key Vault / Secrets Manager equivalent in production) — so DEV/TEST/PROD differ only in configuration, never in code.
5. **A clear seam for identifying the current user** (`CurrentUser` + middleware) — even before real authentication exists, so business code is written from the start against "who is the active user" rather than needing to change once real auth arrives.
6. **Automatic API documentation** (Swagger/OpenAPI) — required from day one for a separate frontend team and/or external API consumers (other government systems, as the brief describes).
7. **Basic CI/CD** (lint + test + build on every push) — even before the deployment target itself is defined, an automated quality gate already prevents regressions from day one (described in `docs/devops.md`).

The common thread: build the cross-cutting "skeleton" (a flexible data model, logging, audit, configuration, an auth seam) before writing the first domain-specific feature — so that every future domain or ministry is "grafted onto" existing infrastructure, rather than requiring changes to it.
