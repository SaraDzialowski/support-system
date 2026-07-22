# Cross-Cutting Support Grants System — Proof of Concept

A full-stack Proof of Concept for searching, filtering, and analyzing government support-grant requests, built for the "Software Developer, Grade C" (מפתח תוכנה רמה ג') take-home exam for the **Cross-Cutting Support Grants** (תמיכות רוחבית) initiative at the Ministry of Culture and Sport.

The goal of this exercise is not to ship a production system, but to demonstrate system-level thinking, architectural decision-making, infrastructure planning, engineering judgment, code quality, and full end-to-end delivery.

**Further reading:**
- [`docs/planning-answers.md`](docs/planning-answers.md) — answers to the eight architecture/planning questions from the brief.
- [`docs/devops.md`](docs/devops.md) — DEV/TEST/PROD, CI/CD, secrets, and deployment strategy (described only, not implemented for this exercise).

## Table of Contents

1. [Overview](#overview)
2. [Engineering Approach](#engineering-approach)
3. [Getting Started](#getting-started)
4. [Project Structure](#project-structure)
5. [Server Architecture](#server-architecture)
6. [Client Architecture](#client-architecture)
7. [Database Design](#database-design)
8. [Designed for Future Extension](#designed-for-future-extension)
9. [Technology Choices](#technology-choices)
10. [Professional Considerations & Trade-offs](#professional-considerations--trade-offs)
11. [Working Assumptions](#working-assumptions)
12. [Known Limitations](#known-limitations)

## Overview

The system lets a ministry employee define search criteria for support-grant requests (submitting organization, support domain, status, year), view results as a table and a chart, save frequent queries for reuse, and — the centerpiece feature — type a question in free-form Hebrew and have it translated into a structured query through a swappable NL/AI layer.

Everything is designed around one core constraint: **the platform must be extensible to new support domains and additional government ministries without a structural rewrite.**
Every architectural decision documented below is in service of that constraint.

## Engineering Approach

This project was built through iterative, prompt-driven collaboration with AI coding assistants — primarily **Claude**  in an agentic, conversational pair-programming workflow, with **GPT** used for supplementary research and secondary opinions during architecture decisions.
This is stated here deliberately rather than left implicit, because effective AI-assisted engineering is itself part of the skill set this role calls for — the Administration is moving toward open-source development with future AI integration, and directing an AI assistant well is a practical extension of that same engineering judgment, not a separate skill to hide.

In practice, that meant:

- **Every request to the assistant was framed as an engineering brief**, not a vague idea.
  It specified the target layer, the pattern to preserve (e.g. "Repository Pattern, no TypeORM leakage into services"), the acceptance criteria, and the relevant existing code to stay consistent with.
  Prompt quality was treated as a first-class engineering skill, on the premise that a capable assistant still requires a competent lead engineer directing it.
- **Architecture was designed in natural-language discussion before implementation.**
  The layering, the multi-tenant seam, the data-driven lookup model, and the `AiQueryProvider` abstraction were all decided as design conversations, then translated into structured implementation prompts.
- **I stayed the decision-maker throughout, not a passive approver.** I didn't line-by-line review every generated diff, but I directed the design, pushed back and asked for changes when a result didn't look or work right, and caught real issues along the way.
  For example, two real logic bugs introduced by an early NL-parser iteration (a false-positive district match, and a false-positive status match colliding with a "most recent" superlative phrase) surfaced this way and were fixed.
  Both are now covered by regression tests in `rule-based-query.provider.spec.ts`.

## Getting Started

### Prerequisites

- **Node.js 20.19+ or 22.12+** 
  The project has also been verified on Node 20.18.
  If that is your installed version, note that the client's `vite`/`@vitejs/plugin-react` dependencies are deliberately pinned to v6/v4 (rather than the latest v8), specifically to avoid a native `rolldown` binding dependency that requires a newer Node runtime.
  No action is needed on your part.
- npm (bundled with Node).

### Step 1 — Server

```bash
cd server
npm install
cp .env.example .env        # optional — every variable has a sensible default
npm run seed                 # creates data/support-system.sqlite and seeds demo data
npm run start:dev
```

The server starts on `http://localhost:3000`.
Full Swagger/OpenAPI documentation (every endpoint, schema, and a live try-it-out console) is available at `http://localhost:3000/api/docs`.

To reset the demo data, simply re-run `npm run seed` — the script idempotently wipes and rebuilds every table.

**Important**: if the server is already running, **restart it** after every `npm run seed`.
`OfficeContextService` and `DemoUserContextService` resolve and cache the active office/user IDs once at startup.
Reseeding generates new UUIDs, so an already-running server ends up pointing at rows that no longer exist.
The tell-tale symptom is a `FOREIGN KEY constraint failed` error when creating a saved query.

### Step 2 — Client

In a separate terminal:

```bash
cd client
npm install
npm run dev
```

The client starts on `http://localhost:5173` and talks to the server via `VITE_API_URL` (default: `http://localhost:3000/api`, see `client/.env.example`).

### Smoke test

1. Open `http://localhost:5173` — you should see the "Search Support Requests" home screen.
2. Click "Search" — roughly 220 support requests should appear, with a chart and a table.
3. Switch to "Free-Text Query" and try one of the suggested example questions.

## Project Structure

```
support-system/
├── server/                       NestJS + TypeScript
│   ├── src/
│   │   ├── database/
│   │   │   ├── entities/         TypeORM entities (including data-driven lookup tables)
│   │   │   ├── seed/              static seed reference data (Hebrew lists)
│   │   │   ├── seed.ts            demo-data seeding script
│   │   │   └── database.module.ts
│   │   ├── common/                cross-cutting infra: middleware, filters, interceptors, decorators
│   │   ├── audit/                 Service + Repository for the audit log
│   │   ├── lookups/                Service + Repository exposing lookup tables to the client
│   │   ├── support-requests/      search, question phrasing, DTOs, Service + Repository (QueryBuilder)
│   │   ├── saved-queries/          CRUD + re-run, Service + Repository
│   │   ├── nl-query/               the free-text query engine (AiQueryProvider + Rule-Based / Claude providers)
│   │   ├── app.module.ts / main.ts
│   │   └── config/configuration.ts
│   └── .env.example
├── client/                        Vite + React + TypeScript
│   └── src/
│       ├── api/                   axios client + react-query hooks + shared types
│       ├── theme/                 MUI theme + RTL cache
│       ├── layout/                AppLayout (navigation, AppBar, role switcher)
│       ├── components/            shared UI (filter form, table, chart, dialogs, ...)
│       └── pages/                 Search / Saved Queries / Free-Text Query
└── docs/                          supporting documents (this README, planning-answers, devops)
```

## Server Architecture

**Layers**: `Controller → Service → Repository → TypeORM/SQLite`.
Every NestJS module (`support-requests`, `saved-queries`, `nl-query`, `lookups`, `audit`) is self-contained and wired together in `app.module.ts`.
There is no circular dependency between modules — `saved-queries` and `nl-query` depend on `support-requests` (reusing its search and question-phrasing logic), but nothing depends back on them.

**Repository Pattern**: every module that touches the database is built from three separate file layers — `*.controller.ts` (HTTP only) → `*.service.ts` (business logic, DTO↔entity mapping, calls into the repository) → `*.repository.ts` (the only file aware of TypeORM/`Repository<T>`).
This is consistent across all four data-accessing modules: `SupportRequestsRepository` (the most complex — builds the filter+aggregation QueryBuilder for both the results table and the chart), `SavedQueriesRepository`, `LookupsRepository`, and `AuditRepository`.
No service imports `typeorm` directly, so swapping the underlying database engine stays isolated to the repository layer alone.

**Data-driven domain model**: support domains, organization types, districts, and statuses are lookup tables — not hardcoded enums — with a stable `code` column used by business logic.
Adding a new support domain is a data row, not a code change.
Full detail under [Designed for Future Extension](#designed-for-future-extension) below.

**Multi-tenancy seam**: `GovernmentOffice` is the tenant root — every dependent entity (`SupportDomain`, `SupportRequest`, `SavedQuery`, `ApplicationUser`) carries a `governmentOfficeId`, and every repository method that reads `SupportRequest` filters by it in one shared `baseQuery()`, so tenant scoping can't be silently forgotten in a new query.
This POC runs a single seeded office, and that scoping is the extent of what's built: `OfficeContextService` resolves and caches one office at server startup, with no per-request mechanism (header, subdomain, auth claim) that maps an incoming request to a specific tenant.
Adding a second office is a data row, as the table above says, but making the running server actually serve *both* offices' users correctly, at the same time, still requires adding that request-level resolution — it's a real seam, not a finished feature.

**Readable question phrasing**: `QuestionBuilderService` turns a `SearchCriteriaDto` (plus resolved lookup names) into a natural Hebrew sentence — matching the exact example format given in the exam brief:

> הצג את כלל בקשות התמיכה שאושרו בתחום התרבות במחוז צפון בשנים 2023–2025, בחלוקה לפי שנה.

The same service backs both the live preview on the search screen (`POST /support-requests/preview-question`) and the free-text query interpretation, so the phrasing is always identical between the two entry points.
(This sentence is generated in Hebrew by design — the target users are Hebrew-speaking ministry staff, and this is the literal UI-facing output of the system, not documentation prose.)

**The NL/AI engine**: `AiQueryProvider` is the interface everything depends on.
Two implementations exist today: `RuleBasedQueryProvider` (deterministic Hebrew keyword/regex matching, extended with synonym coverage, city→district inference, relative-year phrases, and sort/superlative detection for questions like "the oldest request" or "the highest requested amount" — no external dependency, this is the active default) and `ClaudeQueryProvider` (a real LLM integration via the Anthropic API, using structured outputs so the response is guaranteed to match the expected schema).
`NlQueryModule` selects between them via a factory keyed on the `AI_PROVIDER` config value — switching providers touches one config value and zero other files.
`ClaudeQueryProvider` requires an `ANTHROPIC_API_KEY` and is not the active default in this demo purely because it is a paid dependency.

**Error handling, validation, logging**: a global `AllExceptionsFilter` normalizes every error response (consistent JSON to the client + a server-side log entry), a global `ValidationPipe` enforces DTOs (`class-validator`) with `whitelist` + `forbidNonWhitelisted`, and a `LoggingInterceptor` records method/path/status/duration for every request.

**Audit log**: `AuditService` records every search, save/update/delete/re-run of a saved query, and NL-query parse, including the relevant criteria as JSON (`AuditAction` in `database/entities/audit-log.entity.ts`).
The `audit_logs` table is append-only.

**"Authorization" without real authentication**: there is no login flow in this exercise.
`CurrentUserMiddleware` reads an `x-user-role` header (default: ministry employee) and resolves it to a real seeded row in `application_users`, so foreign keys (e.g. `SavedQuery.createdByUserId`) stay valid.
The role switcher in the client's AppBar demonstrates the mechanism.
Moving to real authentication (government SSO) is isolated to replacing this one file — the rest of the system already reads the active user exclusively through `@CurrentUser()`.

## Client Architecture

- **React + TypeScript + Vite**, routed with `react-router-dom` (a home page plus three screens: Search, Saved Queries, Free-Text Query).
- **MUI (Material UI) + RTL**: `stylis-plugin-rtl` transforms all Emotion-generated CSS to RTL automatically — component code is written normally, with no need to "think in RTL" line by line.
  A blue/white government-style palette lives in `theme/theme.ts`, with the Heebo typeface.
- **State/data**: `@tanstack/react-query` handles all server communication (caching, invalidation after mutations).
  No Redux/Zustand — not justified at this scope.
- **`api/`**: a thin access layer (axios + hooks) mapping 1:1 to server endpoints.
  `SearchCriteria` is the single shared type driving the filter form, saved queries, and NL query results alike.
- **Chart**: Recharts, one metric visible at a time (request count / requested amount / approved amount) — deliberately not a dual-Y-axis chart; the user switches metrics via a toggle.
- All UI text, labels, and content are in Hebrew, matching the target users.

## Database Design

**SQLite (a genuine relational engine, not "just a file") + TypeORM + the Repository Pattern.**
Chosen because: (1) zero-config for local development — appropriate for a POC that needs to "work out of the box"; (2) open source; (3) TypeORM decouples business logic from database-specific SQL, so moving to PostgreSQL/SQL Server in production (recommended given government-scale data volume and better concurrent-write support) is a configuration change in `database.module.ts` (`type`, `host`, `port`, ...) — not a rewrite.
`synchronize: true` is used only for this POC; production would use managed migrations (`typeorm migration:generate` / `migration:run`).

**Schema** (see `server/src/database/entities`): `government_offices` (tenant root) → `support_domains`, `application_users`, `saved_queries`; `districts` / `organization_types` / `request_statuses` (global lookups, not tenant-scoped); `applicants` (the submitting body, normalized so one organization can submit requests across multiple years); `support_requests` (the central searchable record, including an `extra_attributes` JSON column as a schema-migration-free seam for domain-specific fields); `audit_logs`.

**Indexing**: `support_requests` carries composite indexes on `(governmentOfficeId, supportYear/statusId/supportDomainId)`, matching the columns it's filtered on directly.
`applicants` carries indexes on `districtId` and `organizationTypeId`, since those two filters — equally prominent in the search form — reach `support_requests` through a join on `applicants` rather than a column on the table itself.

**Saved Queries**: stored as a `filterCriteria` JSON blob (the exact same shape accepted by `POST /support-requests/search`) plus the `generatedQuestion` captured at creation time — so there is no possible drift between what was saved and what the API actually accepts.

## Designed for Future Extension

| Requirement | How it's already handled |
|---|---|
| New support domain | A new row in `support_domains` (optionally with an NL-parser keyword mapping) |
| Additional government ministry (data) | A new row in `government_offices`; every dependent entity already carries `governmentOfficeId`, and every query is scoped through it |
| Additional government ministry (serving it at runtime) | Not yet built — needs a request-level tenant resolver (e.g. from the auth token or subdomain) in place of `OfficeContextService`'s current single cached office |
| New lookup / data source | A new Lookup module: entity + method on `LookupsService` + route on `LookupsController` |
| Domain-specific field that's *stored* | The `extra_attributes` JSON column on `SupportRequest` — no migration |
| Domain-specific field that's *filterable or chartable* | Still needs a real column + index, the same way `districtId`/`organizationTypeId`/`supportDomainId` are — `extra_attributes` only covers display, not querying |
| A real AI/LLM provider | A new class implementing `AiQueryProvider` + one line in `NlQueryModule`'s factory (already done — see `ClaudeQueryProvider`) |
| A different database engine | A configuration change in `database.module.ts` only (the Repository Pattern isolates the rest of the code) |

Further, reasoned detail is in [`docs/planning-answers.md`](docs/planning-answers.md).

## Technology Choices

| Area | Choice | Rationale |
|---|---|---|
| Server | NestJS + TypeScript | Built-in modularity, dependency injection, and validation/Swagger support — a natural fit for a layered architecture with Services and the Repository Pattern |
| Client | React + Vite + MUI | High-quality components out of the box (forms, tables, dialogs) enabling fast, polished UI work; solid RTL support |
| Database | SQLite + TypeORM | See [Database Design](#database-design) above |
| NL Query | A Rule-Based parser (default) + a real `ClaudeQueryProvider`, both behind `AiQueryProvider` | The default requires no API key; the real LLM path is fully implemented and ready to enable (`AI_PROVIDER=claude`) |
| State management | react-query only (no Redux) | The scope (four screens, straightforward server calls) doesn't justify additional global state management |

## Professional Considerations & Trade-offs

A few decisions along the way were genuine trade-offs, not obvious "correct" answers, and are worth calling out explicitly rather than presenting as if there was only ever one reasonable choice.

- **Database engine**: PostgreSQL was seriously considered from the start, since a real government system would run on it, not SQLite.
  SQLite was chosen deliberately for this exercise because it needs zero setup to run, and because the Repository Pattern already isolates the choice to `database.module.ts` — demonstrating that the swap is cheap mattered more here than actually running the "real" production database at this scope.
- **Backend framework**: a lighter Express setup was an option instead of NestJS.
  NestJS's built-in module system, dependency injection, and validation pipeline directly support clear layering and Services/Repository separation, so the extra structure was worth it even at POC size.
- **AI provider for the free-text query engine**: I wanted the free-text query feature to run against a real LLM by default, not just a rule-based parser, since that's the more realistic demonstration of the `AiQueryProvider` abstraction.
  I fully implemented `ClaudeQueryProvider` — a real integration with the Anthropic API using structured outputs — but making it the *default* running provider requires an active, paid Anthropic API subscription, separate from a personal Claude Pro plan (which does not cover API usage).
  I didn't think it was right to purchase API billing solely so the demo would run against a live LLM by default for an exam exercise, so the deterministic rule-based parser stays the active default — free, no external dependency — while the real LLM path is fully built, verified, and one config value away from being switched on by anyone with an API key (see [Known Limitations](#known-limitations)).

## Working Assumptions

- There is no real login mechanism — the active role is chosen via a switcher in the AppBar (an `x-user-role` header), purely to demonstrate the seam.
  No different data or permissions are actually enforced per role in this POC (see Known Limitations).
- A single government office ("Ministry of Culture and Sport") is seeded, with 5 support domains, 6 districts, 4 organization types, 4 statuses, roughly 66 submitting organizations, and roughly 220 support requests spread across 2021–2025.
  This volume was chosen so charts and segmentation look credible without slowing down local runs.
  The exact request count is deterministic across repeated `npm run seed` runs (a fixed-seed PRNG), and only changes if the seed code itself is edited.
- The readable question sentence is shown both as a live preview while choosing filters (light debounce) and as part of search results — the same phrasing logic in both places, to avoid duplicated logic.
- A free-text query's interpretation is shown to the user (the phrased question plus the exact terms recognized in the text) in a confirmation dialog, and running it is a separate, explicit step, with an easy path back to rephrase if the interpretation looks wrong.

## Known Limitations

- **No real authorization between roles**: every role currently sees the same data.
  The data model (`ApplicationUser.role`, `governmentOfficeId`) is ready for this extension (see Question 3 in `planning-answers.md`), but enforcement (role/scope-based guards) is out of scope for this POC.
- **The default NL parser is keyword-based**, not genuine natural-language understanding.
  Sentences that fall well outside the patterns it recognizes (domain/district/status/year/segmentation names, plus the extended synonym and superlative coverage) will not parse correctly.
  A real LLM-backed provider (`ClaudeQueryProvider`) is fully implemented behind the same interface and is one config value away from being the active path — it isn't the default purely because running it requires a paid Anthropic API subscription (distinct from a personal Claude Pro plan), and buying one solely to change this exercise's default configuration didn't seem justified (see [Professional Considerations & Trade-offs](#professional-considerations--trade-offs)).
- **`synchronize: true`** on the database schema (POC only) — production requires managed migrations.
- **A single government office is actually seeded, and there is no per-request tenant resolution** — `OfficeContextService` caches one office at server startup.
  The data model is ready for more than one office; the request-handling path is not.
  Serving multiple offices from one running server needs an actual resolution mechanism (auth claim, subdomain, header) added ahead of that cached single ID (see [Designed for Future Extension](#designed-for-future-extension)).
- **The `AiQueryProvider` swap has only been proven within `SearchCriteriaDto`'s existing shape.** Both `RuleBasedQueryProvider` and `ClaudeQueryProvider` translate free text into that same DTO, so switching providers is real and cheap — but a question that needs something the DTO can't express (an OR across dimensions, free-text applicant-name search, a non-year date range) would be capped by the DTO regardless of which provider is active.
- **No dark mode** in the client — a deliberate choice in favor of one consistent government blue/white visual style.
- **The results chart shows one metric at a time** (not a dual-Y-axis chart) — a deliberate readability choice, not a technical limitation.
