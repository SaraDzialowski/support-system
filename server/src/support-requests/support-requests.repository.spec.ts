import { DataSource } from 'typeorm';
import {
  Applicant,
  District,
  GovernmentOffice,
  OrganizationType,
  RequestStatus,
  SupportDomain,
  SupportRequest,
} from '../database/entities';
import {
  SegmentByOption,
  SortByOption,
  SortDirection,
} from './dto/search-criteria.dto';
import { SupportRequestsRepository } from './support-requests.repository';

/**
 * Integration test against a real (in-memory) SQLite database via TypeORM —
 * exercises the actual QueryBuilder SQL this repository generates, not a
 * mocked Repository<T>. Constructed directly with `new`, bypassing Nest's DI
 * container entirely, since @InjectRepository is just a param decorator with
 * no runtime effect on the constructor signature.
 */
describe('SupportRequestsRepository', () => {
  let dataSource: DataSource;
  let repository: SupportRequestsRepository;

  let officeId: string;
  let northDistrictId: string;
  let southDistrictId: string;
  let cultureId: string;
  let sportId: string;
  let approvedId: string;
  let rejectedId: string;

  beforeAll(async () => {
    dataSource = new DataSource({
      type: 'better-sqlite3',
      database: ':memory:',
      entities: [
        GovernmentOffice,
        SupportDomain,
        OrganizationType,
        District,
        RequestStatus,
        Applicant,
        SupportRequest,
      ],
      synchronize: true,
    });
    await dataSource.initialize();

    repository = new SupportRequestsRepository(
      dataSource.getRepository(SupportRequest),
    );

    const office = await dataSource.getRepository(GovernmentOffice).save({
      code: 'TEST_OFFICE',
      name: 'משרד בדיקה',
      isActive: true,
    });
    officeId = office.id;

    const [north, south] = await dataSource.getRepository(District).save([
      { code: 'NORTH', name: 'צפון', sortOrder: 1 },
      { code: 'SOUTH', name: 'דרום', sortOrder: 2 },
    ]);
    northDistrictId = north.id;
    southDistrictId = south.id;

    const orgType = await dataSource.getRepository(OrganizationType).save({
      code: 'NPO',
      name: 'עמותה',
      sortOrder: 1,
    });

    const [culture, sport] = await dataSource
      .getRepository(SupportDomain)
      .save([
        {
          governmentOfficeId: officeId,
          code: 'CULTURE',
          name: 'תרבות',
          isActive: true,
          sortOrder: 1,
        },
        {
          governmentOfficeId: officeId,
          code: 'SPORT',
          name: 'ספורט',
          isActive: true,
          sortOrder: 2,
        },
      ]);
    cultureId = culture.id;
    sportId = sport.id;

    const [approved, rejected] = await dataSource
      .getRepository(RequestStatus)
      .save([
        { code: 'APPROVED', name: 'אושרה', sortOrder: 1 },
        { code: 'REJECTED', name: 'נדחתה', sortOrder: 2 },
      ]);
    approvedId = approved.id;
    rejectedId = rejected.id;

    const [northApplicant, southApplicant] = await dataSource
      .getRepository(Applicant)
      .save([
        {
          name: 'עמותת הצפון',
          organizationTypeId: orgType.id,
          districtId: northDistrictId,
        },
        {
          name: 'עמותת הדרום',
          organizationTypeId: orgType.id,
          districtId: southDistrictId,
        },
      ]);

    await dataSource.getRepository(SupportRequest).save([
      {
        governmentOfficeId: officeId,
        applicantId: northApplicant.id,
        supportDomainId: cultureId,
        statusId: approvedId,
        supportYear: 2023,
        title: 'בקשה 1 — צפון, תרבות, אושרה, 2023',
        requestedAmount: 10000,
        approvedAmount: 8000,
        submittedDate: '2023-01-10',
        decisionDate: '2023-02-10',
      },
      {
        governmentOfficeId: officeId,
        applicantId: southApplicant.id,
        supportDomainId: sportId,
        statusId: rejectedId,
        supportYear: 2024,
        title: 'בקשה 2 — דרום, ספורט, נדחתה, 2024',
        requestedAmount: 50000,
        approvedAmount: null,
        submittedDate: '2024-06-15',
        decisionDate: '2024-07-01',
      },
      {
        governmentOfficeId: officeId,
        applicantId: northApplicant.id,
        supportDomainId: sportId,
        statusId: approvedId,
        supportYear: 2024,
        title: 'בקשה 3 — צפון, ספורט, אושרה, 2024',
        requestedAmount: 30000,
        approvedAmount: 25000,
        submittedDate: '2024-03-01',
        decisionDate: '2024-04-01',
      },
    ]);
  });

  afterAll(async () => {
    await dataSource.destroy();
  });

  describe('search', () => {
    it('filters by district', async () => {
      const { rows, total } = await repository.search(
        officeId,
        { districtIds: [northDistrictId] },
        1,
        25,
      );

      expect(total).toBe(2);
      expect(
        rows.every((r) => r.applicant.districtId === northDistrictId),
      ).toBe(true);
    });

    it('filters by support domain and status together', async () => {
      const { rows, total } = await repository.search(
        officeId,
        { supportDomainIds: [sportId], statusIds: [approvedId] },
        1,
        25,
      );

      expect(total).toBe(1);
      expect(rows[0].title).toBe('בקשה 3 — צפון, ספורט, אושרה, 2024');
    });

    it('filters by year range', async () => {
      const { total } = await repository.search(
        officeId,
        { yearFrom: 2024, yearTo: 2024 },
        1,
        25,
      );

      expect(total).toBe(2);
    });

    it('paginates results', async () => {
      const page1 = await repository.search(officeId, {}, 1, 2);
      const page2 = await repository.search(officeId, {}, 2, 2);

      expect(page1.total).toBe(3);
      expect(page1.rows).toHaveLength(2);
      expect(page2.rows).toHaveLength(1);
    });

    it('defaults to sorting by submittedDate descending (most recent first)', async () => {
      const { rows } = await repository.search(officeId, {}, 1, 25);
      expect(rows[0].title).toBe('בקשה 2 — דרום, ספורט, נדחתה, 2024');
    });

    it('sorts ascending by submittedDate for "oldest first" style questions', async () => {
      const { rows } = await repository.search(
        officeId,
        {
          sortBy: SortByOption.SubmittedDate,
          sortDirection: SortDirection.Asc,
        },
        1,
        1,
      );

      expect(rows).toHaveLength(1);
      expect(rows[0].title).toBe('בקשה 1 — צפון, תרבות, אושרה, 2023');
    });

    it('sorts descending by requestedAmount for "highest amount" style questions', async () => {
      const { rows } = await repository.search(
        officeId,
        {
          sortBy: SortByOption.RequestedAmount,
          sortDirection: SortDirection.Desc,
        },
        1,
        1,
      );

      expect(rows).toHaveLength(1);
      expect(rows[0].title).toBe('בקשה 2 — דרום, ספורט, נדחתה, 2024');
    });

    it('only returns rows for the requesting government office', async () => {
      const { total } = await repository.search(
        'some-other-office-id',
        {},
        1,
        25,
      );
      expect(total).toBe(0);
    });
  });

  describe('aggregate', () => {
    it('groups by district with correct counts and sums', async () => {
      const buckets = await repository.aggregate(
        officeId,
        {},
        SegmentByOption.District,
      );
      const north = buckets.find((b) => b.bucketKey === 'NORTH')!;
      const south = buckets.find((b) => b.bucketKey === 'SOUTH')!;

      expect(Number(north.count)).toBe(2);
      expect(Number(north.totalRequestedAmount)).toBe(40000);
      expect(Number(north.totalApprovedAmount)).toBe(33000);

      expect(Number(south.count)).toBe(1);
      expect(Number(south.totalRequestedAmount)).toBe(50000);
      expect(Number(south.totalApprovedAmount)).toBe(0);
    });

    it('groups by support domain', async () => {
      const buckets = await repository.aggregate(
        officeId,
        {},
        SegmentByOption.SupportDomain,
      );
      expect(buckets.map((b) => b.bucketKey).sort()).toEqual([
        'CULTURE',
        'SPORT',
      ]);
    });
  });

  describe('getYearRange', () => {
    it('returns the min and max supportYear for the office', async () => {
      const range = await repository.getYearRange(officeId);
      expect(range).toEqual({ min: 2023, max: 2024 });
    });

    it('returns nulls when the office has no requests', async () => {
      const range = await repository.getYearRange('some-other-office-id');
      expect(range).toEqual({ min: null, max: null });
    });
  });
});
