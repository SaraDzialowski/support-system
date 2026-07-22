import { useRef, useState } from 'react';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useParseNlQuery } from '../api/nlQuery';
import { useCreateSavedQuery } from '../api/savedQueries';
import { useSearchSupportRequests } from '../api/supportRequests';
import { SEGMENT_OPTIONS } from '../api/types';
import { NlInterpretationDialog } from '../components/NlInterpretationDialog';
import { ResultsChart } from '../components/ResultsChart';
import { ResultsTable } from '../components/ResultsTable';
import { SaveQueryDialog } from '../components/SaveQueryDialog';
import { StatTiles } from '../components/StatTiles';
import { NlQueryHeroIllustration } from '../components/illustrations';
import { GRADIENT_HERO, BRAND } from '../theme/palette';
import { tonalChipSx } from '../theme/tonalStyles';

/** Cycled across the example/matched-term chips so they read as varied and colorful rather than one flat color. */
const CHIP_COLORS = [
  BRAND.blue.main,
  BRAND.purple.main,
  BRAND.turquoise.dark,
  BRAND.orange.dark,
  BRAND.pink.dark,
];

const EXAMPLES = [
  'הצג את כלל בקשות התמיכה שאושרו בתחום התרבות במחוז צפון בשנים 2023–2025, בחלוקה לפי שנה',
  'הצג את כלל בקשות התמיכה שאושרו לעמותות בתחום הספורט בשנת 2025',
  'בקשות תמיכה שנדחו בתחום הספריות במחוז חיפה, בחלוקה לפי סוג גוף',
  'תן לי את הבקשה האחת הישנה ביותר',
  'מה הבקשה עם הסכום המבוקש הגבוה ביותר בתחום הספורט?',
  'בקשות תמיכה מבאר שבע בשנתיים האחרונות',
  'עמותות שהגישו בקשות תמיכה השנה',
  'בקשות תמיכה במחוז תל אביב, בחלוקה לפי סטטוס',
];

export function NlQueryPage() {
  const [text, setText] = useState('');
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [interpretationDialogOpen, setInterpretationDialogOpen] = useState(false);

  const parseMutation = useParseNlQuery();
  const searchMutation = useSearchSupportRequests();
  const createSavedQuery = useCreateSavedQuery();
  const resultsRef = useRef<HTMLDivElement>(null);

  const interpretation = parseMutation.data;
  const result = searchMutation.data;

  const handleParse = () => {
    if (!text.trim()) return;
    searchMutation.reset();
    parseMutation.mutate(text.trim(), {
      onSuccess: () => setInterpretationDialogOpen(true),
    });
  };

  const handleConfirmInterpretation = () => {
    if (!interpretation) return;
    searchMutation.mutate(interpretation.criteria, {
      onSuccess: () => {
        setInterpretationDialogOpen(false);
        setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
      },
    });
  };

  const segmentLabel = result
    ? (SEGMENT_OPTIONS.find((o) => o.value === result.chart.segmentBy)?.label ?? 'שנה')
    : '';

  return (
    <Stack spacing={3}>
      <Paper
        variant="outlined"
        sx={{
          position: 'relative',
          p: { xs: 2.5, md: 3.5 },
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          background: GRADIENT_HERO,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            insetInlineEnd: -50,
            top: -40,
            opacity: 0.16,
            pointerEvents: 'none',
          }}
        >
          <NlQueryHeroIllustration size={340} />
        </Box>
        <Box sx={{ flex: 1, position: 'relative', zIndex: 1 }}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            שאילתה בשפה חופשית
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            כתבו שאלה בעברית טבעית — המערכת תפרש אותה, תציג את הפרשנות שלה, ותאפשר להריץ אותה כחיפוש רגיל.
          </Typography>
        </Box>
        <Box sx={{ display: { xs: 'none', sm: 'block' }, position: 'relative', zIndex: 1 }}>
          <NlQueryHeroIllustration size={110} />
        </Box>
      </Paper>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack spacing={2}>
          <TextField
            label="השאלה שלכם"
            placeholder="לדוגמה: הצג את כלל בקשות התמיכה שאושרו לעמותות בתחום הספורט בשנת 2025"
            value={text}
            onChange={(e) => setText(e.target.value)}
            multiline
            minRows={2}
            fullWidth
          />
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
              נסו לשאול:
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
              {EXAMPLES.map((example, i) => (
                <Chip
                  key={example}
                  icon={<AutoAwesomeRoundedIcon sx={{ fontSize: 16 }} />}
                  label={example.length > 50 ? `${example.slice(0, 50)}…` : example}
                  variant="outlined"
                  onClick={() => setText(example)}
                  sx={{
                    ...tonalChipSx(CHIP_COLORS[i % CHIP_COLORS.length]),
                    borderRadius: 999,
                    height: 34,
                    fontSize: '0.85rem',
                    '& .MuiChip-icon': { color: 'inherit' },
                  }}
                />
              ))}
            </Stack>
          </Box>
          <Box>
            <Button
              variant="contained"
              size="large"
              startIcon={<AutoAwesomeRoundedIcon />}
              onClick={handleParse}
              loading={parseMutation.isPending}
              disabled={!text.trim()}
            >
              פרש שאלה
            </Button>
          </Box>
        </Stack>
      </Paper>

      {parseMutation.isError && <Alert severity="error">פענוח השאלה נכשל. נסו שוב.</Alert>}

      {interpretation && (
        <NlInterpretationDialog
          open={interpretationDialogOpen}
          question={interpretation.question}
          matchedTerms={interpretation.matchedTerms}
          running={searchMutation.isPending}
          error={searchMutation.isError}
          onTryAgain={() => setInterpretationDialogOpen(false)}
          onConfirm={handleConfirmInterpretation}
        />
      )}

      {result && (
        <>
          <Box ref={resultsRef} sx={{ scrollMarginTop: 84 }} />
          <Divider />
          <StatTiles total={result.total} buckets={result.chart.buckets} />
          <Paper variant="outlined" sx={{ p: 3 }}>
            <ResultsChart buckets={result.chart.buckets} segmentLabel={segmentLabel} />
          </Paper>
          <Paper variant="outlined">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                תוצאות ({result.total})
              </Typography>
              <Button color="secondary" startIcon={<SaveRoundedIcon />} onClick={() => setSaveDialogOpen(true)}>
                שמירת שאילתה
              </Button>
            </Box>
            <Divider />
            <ResultsTable
              rows={result.rows}
              total={result.total}
              page={result.page}
              pageSize={result.pageSize}
              onPageChange={() => undefined}
              onPageSizeChange={() => undefined}
            />
          </Paper>
        </>
      )}

      <SaveQueryDialog
        open={saveDialogOpen}
        question={result?.question ?? interpretation?.question ?? ''}
        saving={createSavedQuery.isPending}
        error={createSavedQuery.isError ? 'שמירת השאילתה נכשלה. נסו שוב.' : undefined}
        onClose={() => setSaveDialogOpen(false)}
        onSave={(name, description) => {
          if (!interpretation) return;
          createSavedQuery.mutate(
            {
              name,
              description: description || undefined,
              filterCriteria: interpretation.criteria,
              sourceNlText: text.trim(),
            },
            { onSuccess: () => setSaveDialogOpen(false) },
          );
        }}
      />
    </Stack>
  );
}
