import { useRef, useState } from 'react';
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { useSupportDomains } from '../api/lookups';
import {
  useDeleteSavedQuery,
  useRunSavedQuery,
  useSavedQueries,
  useUpdateSavedQuery,
} from '../api/savedQueries';
import type { SavedQuery, SearchResult } from '../api/types';
import { SEGMENT_OPTIONS } from '../api/types';
import { QuestionCard } from '../components/QuestionCard';
import { ResultsChart } from '../components/ResultsChart';
import { ResultsTable } from '../components/ResultsTable';
import { SavedQueryEditDialog } from '../components/SavedQueryEditDialog';
import { StatTiles } from '../components/StatTiles';
import { EmptySavedQueriesIllustration } from '../components/illustrations';
import { BRAND, GRADIENT_HERO } from '../theme/palette';
import { tonalIconButtonSx } from '../theme/tonalStyles';
import { getDomainVisual } from '../theme/visuals';

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' });
}

export function SavedQueriesPage() {
  const savedQueriesQuery = useSavedQueries();
  const supportDomainsQuery = useSupportDomains();
  const runSavedQuery = useRunSavedQuery();
  const deleteSavedQuery = useDeleteSavedQuery();
  const updateSavedQuery = useUpdateSavedQuery();

  const [activeResult, setActiveResult] = useState<{ query: SavedQuery; result: SearchResult } | null>(null);
  const [editTarget, setEditTarget] = useState<SavedQuery | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SavedQuery | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const savedQueries = savedQueriesQuery.data ?? [];
  const domainById = new Map((supportDomainsQuery.data ?? []).map((d) => [d.id, d]));

  const handleRun = (query: SavedQuery) => {
    runSavedQuery.mutate(query.id, {
      onSuccess: (result) => {
        setActiveResult({ query, result });
        setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
      },
    });
  };

  const segmentLabel = activeResult
    ? (SEGMENT_OPTIONS.find((o) => o.value === activeResult.result.chart.segmentBy)?.label ?? 'שנה')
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
          <EmptySavedQueriesIllustration size={340} />
        </Box>
        <Box sx={{ flex: 1, position: 'relative', zIndex: 1 }}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            שאילתות שמורות
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            שאילתות שנשמרו ממסך החיפוש או מהשאילתה בשפה חופשית — ניתן להריץ מחדש, לערוך או למחוק.
          </Typography>
        </Box>
        <Box sx={{ display: { xs: 'none', sm: 'block' }, position: 'relative', zIndex: 1 }}>
          <EmptySavedQueriesIllustration size={110} />
        </Box>
      </Paper>

      {savedQueriesQuery.isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {!savedQueriesQuery.isLoading && savedQueries.length === 0 && (
        <Stack spacing={1.5} sx={{ alignItems: 'center', py: 5 }}>
          <EmptySavedQueriesIllustration size={150} />
          <Typography color="text.secondary">
            עדיין אין שאילתות שמורות. ניתן לשמור שאילתה ממסך החיפוש או ממסך השאילתה בשפה חופשית.
          </Typography>
        </Stack>
      )}

      <Stack spacing={2}>
        {savedQueries.map((query) => {
          const domains = (query.filterCriteria.supportDomainIds ?? [])
            .map((id) => domainById.get(id))
            .filter((d): d is NonNullable<typeof d> => Boolean(d));
          const accentColor = domains.length > 0 ? getDomainVisual(domains[0].code).color : BRAND.blue.main;

          return (
            <Paper
              key={query.id}
              variant="outlined"
              sx={{
                p: 2.5,
                borderInlineStart: '4px solid',
                borderInlineStartColor: accentColor,
                transition: 'box-shadow 0.2s, transform 0.2s',
                '&:hover': { boxShadow: 3, transform: 'translateY(-2px)' },
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ flex: 1, minWidth: 240 }}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }} useFlexGap>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      {query.name}
                    </Typography>
                    {query.sourceNlText && <Chip size="small" label="מקור: שפה חופשית" variant="outlined" />}
                    {domains.map((domain) => {
                      const { icon: Icon, color } = getDomainVisual(domain.code);
                      return (
                        <Chip
                          key={domain.id}
                          size="small"
                          icon={<Icon style={{ color }} />}
                          label={domain.name}
                          sx={{ bgcolor: alpha(color, 0.12) }}
                        />
                      );
                    })}
                  </Stack>
                  {query.description && (
                    <Typography variant="body2" color="text.secondary">
                      {query.description}
                    </Typography>
                  )}
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {query.generatedQuestion}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    נוצרה: {formatDateTime(query.createdAt)}
                    {query.lastRunAt ? ` · הורצה לאחרונה: ${formatDateTime(query.lastRunAt)}` : ' · טרם הורצה'}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  <Tooltip title="הרצה">
                    <IconButton onClick={() => handleRun(query)} sx={tonalIconButtonSx(BRAND.turquoise.dark)}>
                      <PlayArrowRoundedIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="עריכה">
                    <IconButton onClick={() => setEditTarget(query)} sx={tonalIconButtonSx(BRAND.purple.main)}>
                      <EditRoundedIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="מחיקה">
                    <IconButton onClick={() => setDeleteTarget(query)} sx={tonalIconButtonSx('#d03b3b')}>
                      <DeleteRoundedIcon />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>
            </Paper>
          );
        })}
      </Stack>

      {runSavedQuery.isError && <Alert severity="error">הרצת השאילתה נכשלה. נסו שוב.</Alert>}

      {activeResult && (
        <>
          <Box ref={resultsRef} sx={{ scrollMarginTop: 84 }} />
          <Divider />
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            תוצאות: {activeResult.query.name}
          </Typography>
          <QuestionCard question={activeResult.result.question} />
          <StatTiles total={activeResult.result.total} buckets={activeResult.result.chart.buckets} />
          <Paper variant="outlined" sx={{ p: 3 }}>
            <ResultsChart buckets={activeResult.result.chart.buckets} segmentLabel={segmentLabel} />
          </Paper>
          <Paper variant="outlined">
            <ResultsTable
              rows={activeResult.result.rows}
              total={activeResult.result.total}
              page={activeResult.result.page}
              pageSize={activeResult.result.pageSize}
              onPageChange={() => undefined}
              onPageSizeChange={() => undefined}
            />
          </Paper>
        </>
      )}

      <SavedQueryEditDialog
        open={editTarget != null}
        savedQuery={editTarget}
        saving={updateSavedQuery.isPending}
        error={updateSavedQuery.isError ? 'עדכון השאילתה נכשל. נסו שוב.' : undefined}
        onClose={() => setEditTarget(null)}
        onSave={(input) => {
          if (!editTarget) return;
          updateSavedQuery.mutate(
            { id: editTarget.id, ...input },
            { onSuccess: () => setEditTarget(null) },
          );
        }}
      />

      <Dialog open={deleteTarget != null} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>מחיקת שאילתה שמורה</DialogTitle>
        <DialogContent>
          <DialogContentText>
            למחוק את השאילתה &quot;{deleteTarget?.name}&quot;? לא ניתן לשחזר פעולה זו.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>ביטול</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              if (!deleteTarget) return;
              deleteSavedQuery.mutate(deleteTarget.id, {
                onSuccess: () => {
                  setDeleteTarget(null);
                  if (activeResult?.query.id === deleteTarget.id) setActiveResult(null);
                },
              });
            }}
          >
            מחיקה
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
