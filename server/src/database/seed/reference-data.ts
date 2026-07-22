import { UserRole } from '../entities';

/** Static seed values for every lookup table. Adding a row here (and re-running the seed) is how a new district/domain/org-type/status gets into the system — never a code change to the search or NL-parser logic. */

export const DISTRICTS = [
  { code: 'NORTH', name: 'צפון', sortOrder: 1 },
  { code: 'HAIFA', name: 'חיפה', sortOrder: 2 },
  { code: 'CENTER', name: 'מרכז', sortOrder: 3 },
  { code: 'TEL_AVIV', name: 'תל אביב', sortOrder: 4 },
  { code: 'JERUSALEM', name: 'ירושלים', sortOrder: 5 },
  { code: 'SOUTH', name: 'דרום', sortOrder: 6 },
] as const;

export const ORGANIZATION_TYPES = [
  { code: 'NPO', name: 'עמותה', sortOrder: 1 },
  { code: 'LOCAL_AUTHORITY', name: 'רשות מקומית', sortOrder: 2 },
  { code: 'SOCIETY', name: 'אגודה', sortOrder: 3 },
  { code: 'CULTURAL_INSTITUTION', name: 'מוסד תרבות', sortOrder: 4 },
] as const;

export const REQUEST_STATUSES = [
  { code: 'SUBMITTED', name: 'הוגשה', sortOrder: 1 },
  { code: 'UNDER_REVIEW', name: 'בבדיקה', sortOrder: 2 },
  { code: 'APPROVED', name: 'אושרה', sortOrder: 3 },
  { code: 'REJECTED', name: 'נדחתה', sortOrder: 4 },
] as const;

export const SUPPORT_DOMAINS = [
  { code: 'CULTURE', name: 'תרבות', sortOrder: 1 },
  { code: 'SPORT', name: 'ספורט', sortOrder: 2 },
  { code: 'MUSEUMS', name: 'מוזיאונים', sortOrder: 3 },
  { code: 'LIBRARIES', name: 'ספריות', sortOrder: 4 },
  { code: 'CULTURAL_EVENTS', name: 'אירועי תרבות', sortOrder: 5 },
] as const;

export const GOVERNMENT_OFFICE = {
  code: 'CULTURE_SPORT',
  name: 'משרד התרבות והספורט',
};

export const APPLICATION_USERS = [
  {
    fullName: 'נועה כהן',
    email: 'noa.cohen@culture.gov.il',
    role: UserRole.MinistryEmployee,
  },
  {
    fullName: 'דוד לוי',
    email: 'david.levi@culture.gov.il',
    role: UserRole.CommitteeMember,
  },
  {
    fullName: 'מיכל אברהם',
    email: 'michal.avraham@culture.gov.il',
    role: UserRole.Accountant,
  },
  {
    fullName: 'יוסי מזרחי',
    email: 'yossi.mizrahi@culture.gov.il',
    role: UserRole.Admin,
  },
];

/** City/settlement pools per district, used to build believable applicant names. */
export const DISTRICT_CITIES: Record<string, string[]> = {
  NORTH: ['נהריה', 'כרמיאל', 'צפת', 'קריית שמונה', 'עפולה', 'טבריה'],
  HAIFA: ['חיפה', 'קריית אתא', 'קריית ביאליק', 'טירת כרמל', 'נשר'],
  CENTER: ['פתח תקווה', 'רמת גן', 'ראשון לציון', 'רחובות', 'הרצליה', 'נתניה'],
  TEL_AVIV: ['תל אביב-יפו', 'גבעתיים', 'בת ים', 'רמת השרון'],
  JERUSALEM: ['ירושלים', 'מעלה אדומים', 'מבשרת ציון', 'ביתר עילית'],
  SOUTH: ['באר שבע', 'אשדוד', 'אשקלון', 'אילת', 'דימונה', 'ערד'],
};

/** Name templates per organization type — {city} is substituted with a district city. */
export const ORGANIZATION_NAME_TEMPLATES: Record<string, string[]> = {
  NPO: [
    'עמותת {city} לתרבות ואמנות',
    'עמותת {city} לקידום הספורט',
    'עמותת {city} למען הקהילה',
  ],
  LOCAL_AUTHORITY: [
    'עיריית {city}',
    'המועצה המקומית {city}',
    'המועצה האזורית {city}',
  ],
  SOCIETY: [
    'אגודת הספורט {city}',
    'האגודה למען אמנויות הבמה {city}',
    'אגודת התרבות {city}',
  ],
  CULTURAL_INSTITUTION: [
    'המרכז התרבותי {city}',
    'מוסד תרבות {city}',
    'ההיכל התרבותי {city}',
  ],
};

/** Title templates per support domain — {year} is substituted with the request's support year. */
export const REQUEST_TITLE_TEMPLATES: Record<string, string[]> = {
  CULTURE: [
    'תמיכה בפעילות תרבות קהילתית {year}',
    'תמיכה בהפקה אמנותית מקומית {year}',
  ],
  SPORT: ['תמיכה בפעילות ספורט נוער {year}', 'תמיכה ברכישת ציוד ספורט {year}'],
  MUSEUMS: [
    'תמיכה בתערוכה מוזיאלית {year}',
    'תמיכה בשימור אוסף מוזיאוני {year}',
  ],
  LIBRARIES: [
    'תמיכה בפעילות ספרייתית קהילתית {year}',
    'תמיכה ברכישת ספרים והעשרה {year}',
  ],
  CULTURAL_EVENTS: [
    'תמיכה באירוע תרבות עירוני {year}',
    'תמיכה בפסטיבל תרבות מקומי {year}',
  ],
};
