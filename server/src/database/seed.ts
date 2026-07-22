import 'reflect-metadata';
import * as fs from 'fs';
import * as path from 'path';
import { DataSource } from 'typeorm';
import {
  Applicant,
  ApplicationUser,
  AuditLog,
  District,
  GovernmentOffice,
  OrganizationType,
  RequestStatus,
  SavedQuery,
  SupportDomain,
  SupportRequest,
} from './entities';
import {
  APPLICATION_USERS,
  DISTRICT_CITIES,
  DISTRICTS,
  GOVERNMENT_OFFICE,
  ORGANIZATION_NAME_TEMPLATES,
  ORGANIZATION_TYPES,
  REQUEST_STATUSES,
  REQUEST_TITLE_TEMPLATES,
  SUPPORT_DOMAINS,
} from './seed/reference-data';

const DATABASE_PATH = process.env.DATABASE_PATH ?? 'data/support-system.sqlite';
const SUPPORT_YEARS = [2021, 2022, 2023, 2024, 2025];

/** Small seeded PRNG (mulberry32) so re-running the seed reproduces the same "realistic" dataset every time. */
function createRng(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function pickWeighted<T>(rng: () => number, entries: [T, number][]): T {
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = rng() * total;
  for (const [value, weight] of entries) {
    if (roll < weight) return value;
    roll -= weight;
  }
  return entries[entries.length - 1][0];
}

function shuffle<T>(rng: () => number, arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function randomDateInYear(rng: () => number, year: number): Date {
  const start = new Date(year, 0, 1).getTime();
  const end = new Date(year, 11, 31).getTime();
  return new Date(start + rng() * (end - start));
}

function toDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

async function seed(): Promise<void> {
  fs.mkdirSync(path.dirname(DATABASE_PATH), { recursive: true });

  const dataSource = new DataSource({
    type: 'better-sqlite3',
    database: DATABASE_PATH,
    entities: [
      GovernmentOffice,
      SupportDomain,
      OrganizationType,
      District,
      RequestStatus,
      Applicant,
      SupportRequest,
      ApplicationUser,
      SavedQuery,
      AuditLog,
    ],
    synchronize: true,
  });
  await dataSource.initialize();
  console.log(`מחובר למסד הנתונים: ${DATABASE_PATH}`);

  // Idempotent re-seed: wipe everything and rebuild. FK checks are off for
  // the DELETEs so table order doesn't matter.
  await dataSource.query('PRAGMA foreign_keys = OFF');
  const tables = [
    'audit_logs',
    'saved_queries',
    'support_requests',
    'applicants',
    'support_domains',
    'application_users',
    'districts',
    'organization_types',
    'request_statuses',
    'government_offices',
  ];
  for (const table of tables) {
    await dataSource.query(`DELETE FROM ${table}`);
  }
  await dataSource.query('PRAGMA foreign_keys = ON');

  const officeRepo = dataSource.getRepository(GovernmentOffice);
  const office = await officeRepo.save(
    officeRepo.create({ ...GOVERNMENT_OFFICE, isActive: true }),
  );

  const districtRepo = dataSource.getRepository(District);
  const districts = await districtRepo.save(
    DISTRICTS.map((d) => districtRepo.create(d)),
  );

  const orgTypeRepo = dataSource.getRepository(OrganizationType);
  const organizationTypes = await orgTypeRepo.save(
    ORGANIZATION_TYPES.map((o) => orgTypeRepo.create(o)),
  );

  const statusRepo = dataSource.getRepository(RequestStatus);
  const statuses = await statusRepo.save(
    REQUEST_STATUSES.map((s) => statusRepo.create(s)),
  );

  const domainRepo = dataSource.getRepository(SupportDomain);
  const domains = await domainRepo.save(
    SUPPORT_DOMAINS.map((d) =>
      domainRepo.create({
        ...d,
        governmentOfficeId: office.id,
        isActive: true,
      }),
    ),
  );

  const userRepo = dataSource.getRepository(ApplicationUser);
  await userRepo.save(
    APPLICATION_USERS.map((u) =>
      userRepo.create({ ...u, governmentOfficeId: office.id }),
    ),
  );

  const rng = createRng(42);

  const applicantRepo = dataSource.getRepository(Applicant);
  const applicantsToCreate: Applicant[] = [];
  for (const district of districts) {
    const cities = DISTRICT_CITIES[district.code];
    for (const orgType of organizationTypes) {
      const templates = ORGANIZATION_NAME_TEMPLATES[orgType.code];
      const cityCount =
        orgType.code === 'LOCAL_AUTHORITY'
          ? Math.min(2, cities.length)
          : Math.min(3, cities.length);
      const chosenCities = shuffle(rng, cities).slice(0, cityCount);
      for (const city of chosenCities) {
        const template = pick(rng, templates);
        applicantsToCreate.push(
          applicantRepo.create({
            name: template.replace('{city}', city),
            registrationNumber: String(
              500000000 + Math.floor(rng() * 400000000),
            ),
            organizationTypeId: orgType.id,
            districtId: district.id,
          }),
        );
      }
    }
  }
  const applicants = await applicantRepo.save(applicantsToCreate);
  console.log(`נוצרו ${applicants.length} גופים מגישים`);

  const approvedStatus = statuses.find((s) => s.code === 'APPROVED')!;
  const submittedStatus = statuses.find((s) => s.code === 'SUBMITTED')!;
  const underReviewStatus = statuses.find((s) => s.code === 'UNDER_REVIEW')!;
  const rejectedStatus = statuses.find((s) => s.code === 'REJECTED')!;

  const requestRepo = dataSource.getRepository(SupportRequest);
  const requestsToCreate: SupportRequest[] = [];
  for (const applicant of applicants) {
    const requestCount = 2 + Math.floor(rng() * 4);
    for (let i = 0; i < requestCount; i++) {
      const year = pick(rng, SUPPORT_YEARS);
      const domain = pick(rng, domains);
      const status = pickWeighted(rng, [
        [approvedStatus, 45],
        [submittedStatus, 25],
        [underReviewStatus, 15],
        [rejectedStatus, 15],
      ]);
      const submittedDate = randomDateInYear(rng, year);
      const requestedAmount =
        Math.round((20000 + rng() * 480000) / 1000) * 1000;
      const isDecided =
        status.code === 'APPROVED' || status.code === 'REJECTED';
      const approvedAmount =
        status.code === 'APPROVED'
          ? Math.round((requestedAmount * (0.4 + rng() * 0.55)) / 500) * 500
          : null;
      const decisionDate = isDecided
        ? toDateOnly(
            new Date(
              submittedDate.getTime() + (20 + rng() * 70) * 24 * 60 * 60 * 1000,
            ),
          )
        : null;

      requestsToCreate.push(
        requestRepo.create({
          governmentOfficeId: office.id,
          applicantId: applicant.id,
          supportDomainId: domain.id,
          statusId: status.id,
          supportYear: year,
          title: pick(rng, REQUEST_TITLE_TEMPLATES[domain.code]).replace(
            '{year}',
            String(year),
          ),
          description: null,
          requestedAmount,
          approvedAmount,
          submittedDate: toDateOnly(submittedDate),
          decisionDate,
          extraAttributes: null,
        }),
      );
    }
  }
  await requestRepo.save(requestsToCreate);
  console.log(`נוצרו ${requestsToCreate.length} בקשות תמיכה`);

  await dataSource.destroy();
  console.log('הזרעת הנתונים הושלמה בהצלחה.');
}

seed().catch((error: unknown) => {
  console.error('שגיאה בהרצת ה-seed:', error);
  process.exit(1);
});
