import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import BookmarksRoundedIcon from '@mui/icons-material/BookmarksRounded';
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import type { SvgIconComponent } from '@mui/icons-material';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { useDistricts, useOrganizationTypes, useSupportDomains } from '../api/lookups';
import { IconBadge } from '../components/IconBadge';
import { Reveal } from '../components/Reveal';
import {
  HomeHeroIllustration,
  HomeNlQueryIllustration,
  HomeSavedQueriesIllustration,
  HomeSearchIllustration,
} from '../components/illustrations';
import { BRAND } from '../theme/palette';

interface Feature {
  path: string;
  title: string;
  description: string;
  color: string;
  icon: SvgIconComponent;
  cta: string;
  Illustration: (props: { size?: number }) => React.ReactElement;
}

const FEATURES: Feature[] = [
  {
    path: '/search',
    title: 'חיפוש בקשות תמיכה',
    description:
      'הגדירו קריטריונים לפי גוף מגיש, תחום תמיכה, מחוז, סטטוס ושנה — קבלו מיד שאלה מנוסחת בעברית, טבלה מסודרת וגרף לפי הפילוח שבחרתם.',
    color: BRAND.blue.main,
    icon: SearchRoundedIcon,
    cta: 'למסך החיפוש',
    Illustration: HomeSearchIllustration,
  },
  {
    path: '/saved-queries',
    title: 'שאילתות שמורות',
    description: 'שמרו שאילתות שחוזרות על עצמן, עדכנו אותן בכל עת, ומחקו מה שלא רלוונטי — והריצו מחדש בלחיצה אחת.',
    color: BRAND.purple.main,
    icon: BookmarksRoundedIcon,
    cta: 'לשאילתות השמורות',
    Illustration: HomeSavedQueriesIllustration,
  },
  {
    path: '/nl-query',
    title: 'שאילתה בשפה חופשית',
    description:
      'כתבו שאלה בעברית טבעית — המערכת מפרשת אותה, ממירה למבנה שאילתה, מציגה את הפרשנות שלה, ומאפשרת להריץ.',
    color: BRAND.turquoise.dark,
    icon: AutoAwesomeRoundedIcon,
    cta: 'לשאילתה בשפה חופשית',
    Illustration: HomeNlQueryIllustration,
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const domainsQuery = useSupportDomains();
  const districtsQuery = useDistricts();
  const organizationTypesQuery = useOrganizationTypes();

  const stats = [
    { label: 'תחומי תמיכה', value: domainsQuery.data?.length ?? 0, icon: CategoryRoundedIcon, color: BRAND.blue.main },
    { label: 'מחוזות', value: districtsQuery.data?.length ?? 0, icon: PlaceRoundedIcon, color: BRAND.purple.main },
    {
      label: 'סוגי גוף מגיש',
      value: organizationTypesQuery.data?.length ?? 0,
      icon: AccountBalanceRoundedIcon,
      color: BRAND.turquoise.dark,
    },
  ];

  return (
    <Stack spacing={10}>
      {/* Hero */}
      <Reveal>
        <Paper
          variant="outlined"
          sx={{
            position: 'relative',
            overflow: 'hidden',
            p: { xs: 4, md: 8 },
            background: `linear-gradient(135deg, ${BRAND.blue.tint} 0%, ${BRAND.purple.tint} 55%, ${BRAND.turquoise.tint} 100%)`,
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: 20,
              insetInlineEnd: 60,
              width: 14,
              height: 14,
              borderRadius: '50%',
              bgcolor: alpha(BRAND.orange.main, 0.5),
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              bottom: 40,
              insetInlineStart: 80,
              width: 10,
              height: 10,
              borderRadius: '50%',
              bgcolor: alpha(BRAND.pink.main, 0.5),
            }}
          />

          <Box
            sx={{
              position: 'relative',
              zIndex: 1,
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: 'center',
              gap: { xs: 4, md: 6 },
            }}
          >
            <Box sx={{ flex: 1.2, textAlign: { xs: 'center', md: 'start' } }}>
              <IconBadge icon={AccountBalanceRoundedIcon} color={BRAND.blue.main} size={72} />
              <Typography variant="h2" sx={{ fontWeight: 800, mt: 3, fontSize: { xs: '2.4rem', md: '3.4rem' } }}>
                מערכת תמיכות רוחבית
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ mt: 2, fontWeight: 600, fontSize: { xs: '1.25rem', md: '1.5rem' } }}
              >
                פלטפורמה ממשלתית מודרנית לניהול וחיפוש בקשות תמיכה בתחומי התרבות והספורט
              </Typography>
              <Typography
                color="text.secondary"
                sx={{ mt: 3, fontSize: { xs: '1.05rem', md: '1.2rem' }, lineHeight: 1.8 }}
              >
                הגדירו קריטריונים לחיפוש, קבלו תוצאות בטבלה ובגרף, שמרו שאילתות נפוצות להרצה חוזרת, או פשוט
                כתבו שאלה בעברית טבעית ותנו למערכת לפרש אותה. הכל במקום אחד, בנוי לתמוך בהרחבה עתידית לתחומי
                תמיכה ומשרדי ממשלה נוספים.
              </Typography>
              <Stack
                direction="row"
                spacing={2}
                sx={{ mt: 4, flexWrap: 'wrap', justifyContent: { xs: 'center', md: 'flex-start' } }}
              >
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<SearchRoundedIcon />}
                  onClick={() => navigate('/search')}
                >
                  התחילו לחפש
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  color="secondary"
                  startIcon={<AutoAwesomeRoundedIcon />}
                  onClick={() => navigate('/nl-query')}
                >
                  נסו שאילתה בשפה חופשית
                </Button>
              </Stack>
            </Box>
            <Box sx={{ flex: '0 0 auto' }}>
              <HomeHeroIllustration size={300} />
            </Box>
          </Box>
        </Paper>
      </Reveal>

      {/* Alternating feature sections — big illustration beside the text, not decorative background */}
      <Stack spacing={8}>
        {FEATURES.map((feature, index) => (
          <Reveal key={feature.path} delay={index * 100}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', md: index % 2 === 0 ? 'row' : 'row-reverse' },
                alignItems: 'center',
                gap: { xs: 3, md: 6 },
              }}
            >
              <Box sx={{ flex: '0 0 auto', display: 'flex', justifyContent: 'center' }}>
                <feature.Illustration size={260} />
              </Box>
              <Box sx={{ flex: 1 }}>
                <IconBadge icon={feature.icon} color={feature.color} size={64} />
                <Typography variant="h3" sx={{ fontWeight: 800, mt: 2.5, fontSize: { xs: '1.9rem', md: '2.5rem' } }}>
                  {feature.title}
                </Typography>
                <Typography
                  color="text.secondary"
                  sx={{ mt: 2, fontSize: { xs: '1.15rem', md: '1.3rem' }, lineHeight: 1.9 }}
                >
                  {feature.description}
                </Typography>
                <Button
                  variant="contained"
                  size="large"
                  sx={{ mt: 3, fontSize: '1.05rem', px: 3.5, py: 1.25 }}
                  onClick={() => navigate(feature.path)}
                >
                  {feature.cta}
                </Button>
              </Box>
            </Box>
          </Reveal>
        ))}
      </Stack>

      {/* Stats strip */}
      <Reveal>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
            }}
          >
            {stats.map((stat) => (
              <Stack key={stat.label} direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                <IconBadge icon={stat.icon} color={stat.color} size={56} />
                <Box>
                  <Typography variant="h3" sx={{ fontWeight: 800, fontSize: { xs: '1.9rem', md: '2.4rem' } }}>
                    {stat.value}
                  </Typography>
                  <Typography sx={{ fontSize: '1.05rem' }} color="text.secondary">
                    {stat.label}
                  </Typography>
                </Box>
              </Stack>
            ))}
          </Box>
        </Paper>
      </Reveal>

      {/* About */}
      <Reveal>
        <Paper variant="outlined" sx={{ p: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 800, fontSize: { xs: '1.7rem', md: '2.1rem' } }}>
            אודות המערכת
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 2, fontSize: '1.15rem', lineHeight: 1.9 }}>
            זהו Proof of Concept שנבנה עבור מינהל התרבות והספורט, כחלק מפרויקט &quot;תמיכות רוחבית&quot; —
            מערכת ממשלתית מרכזית לניהול תהליכי תמיכה. הארכיטקטורה מודולרית מהיסוד: תחומי תמיכה, סוגי גוף,
            מחוזות וסטטוסים הם נתונים ולא קוד קשיח, כך שהוספת תחום תמיכה חדש או משרד ממשלתי נוסף בעתיד לא
            דורשת שינוי משמעותי בקוד. מנוע השפה החופשית בנוי מאחורי ממשק Provider מופשט, כדי לאפשר בעתיד
            מעבר פשוט לספק AI אמיתי.
          </Typography>
        </Paper>
      </Reveal>
    </Stack>
  );
}
