import { useEffect, useRef, useState } from 'react';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useDistricts, useOrganizationTypes, useRequestStatuses, useSupportDomains } from '../api/lookups';
import { useCreateSavedQuery } from '../api/savedQueries';
import { previewQuestion, useSearchSupportRequests, useYearRange } from '../api/supportRequests';
import type { SearchCriteria } from '../api/types';
import { SEGMENT_OPTIONS } from '../api/types';
import { FilterForm } from '../components/FilterForm';
import { QuestionCard } from '../components/QuestionCard';
import { ResultsChart } from '../components/ResultsChart';
import { ResultsTable } from '../components/ResultsTable';
import { SaveQueryDialog } from '../components/SaveQueryDialog';
import { StatTiles } from '../components/StatTiles';
import { SearchHeroIllustration } from '../components/illustrations';
import { BRAND, GRADIENT_HERO } from '../theme/palette';

export function SearchPage() {
  const districtsQuery = useDistricts();
  const organizationTypesQuery = useOrganizationTypes();
  const supportDomainsQuery = useSupportDomains();
  const statusesQuery = useRequestStatuses();
  const yearRangeQuery = useYearRange();

  const [criteria, setCriteria] = useState<SearchCriteria>({ segmentBy: 'year', page: 1, pageSize: 25 });
  const [yearsInitialized, setYearsInitialized] = useState(false);
  const [previewText, setPreviewText] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);

  const searchMutation = useSearchSupportRequests();
  const createSavedQuery = useCreateSavedQuery();
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!yearsInitialized && yearRangeQuery.data?.min != null && yearRangeQuery.data.max != null) {
      setCriteria((c) => ({ ...c, yearFrom: yearRangeQuery.data!.min!, yearTo: yearRangeQuery.data!.max! }));
      setYearsInitialized(true);
    }
  }, [yearsInitialized, yearRangeQuery.data]);

  useEffect(() => {
    if (!yearsInitialized) return;
    setPreviewLoading(true);
    const handle = setTimeout(() => {
      previewQuestion(criteria)
        .then((question) => setPreviewText(question))
        .finally(() => setPreviewLoading(false));
    }, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    yearsInitialized,
    criteria.districtIds,
    criteria.organizationTypeIds,
    criteria.supportDomainIds,
    criteria.statusIds,
    criteria.yearFrom,
    criteria.yearTo,
    criteria.segmentBy,
  ]);

  const isLoadingLookups =
    districtsQuery.isLoading ||
    organizationTypesQuery.isLoading ||
    supportDomainsQuery.isLoading ||
    statusesQuery.isLoading ||
    !yearsInitialized;

  const runSearch = (overrides?: Partial<SearchCriteria>) => {
    const next = { ...criteria, ...overrides };
    setCriteria(next);
    searchMutation.mutate(next);
  };

  const handleSearchSubmit = () => {
    const next = { ...criteria, page: 1 };
    setCriteria(next);
    searchMutation.mutate(next, {
      onSuccess: () => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    });
  };

  const result = searchMutation.data;
  const segmentLabel =
    SEGMENT_OPTIONS.find((opt) => opt.value === (criteria.segmentBy ?? 'year'))?.label ?? 'שנה';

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
          <SearchHeroIllustration size={340} />
        </Box>
        <Box sx={{ flex: 1, position: 'relative', zIndex: 1 }}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            חיפוש בקשות תמיכה
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            בחרו קריטריונים לחיפוש — המערכת תנסח את השאלה ותציג טבלה וגרף לפי הבחירה.
          </Typography>
        </Box>
        <Box sx={{ display: { xs: 'none', sm: 'block' }, position: 'relative', zIndex: 1 }}>
          <SearchHeroIllustration size={110} />
        </Box>
      </Paper>

      <Paper variant="outlined" sx={{ p: 3, borderTop: '3px solid', borderTopColor: BRAND.purple.main }}>
        <FilterForm
          districts={districtsQuery.data ?? []}
          organizationTypes={organizationTypesQuery.data ?? []}
          supportDomains={supportDomainsQuery.data ?? []}
          statuses={statusesQuery.data ?? []}
          isLoadingLookups={isLoadingLookups}
          yearBounds={{ min: yearRangeQuery.data?.min ?? 2020, max: yearRangeQuery.data?.max ?? 2025 }}
          criteria={criteria}
          onChange={setCriteria}
          onSubmit={handleSearchSubmit}
          submitting={searchMutation.isPending}
        />
      </Paper>

      {!isLoadingLookups && (
        <QuestionCard question={result?.question ?? previewText} loading={previewLoading && !result} />
      )}

      {searchMutation.isError && <Alert severity="error">אירעה שגיאה בהרצת החיפוש. נסו שוב.</Alert>}

      {result && (
        <>
          <Box ref={resultsRef} sx={{ scrollMarginTop: 84 }} />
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
              onPageChange={(page) => runSearch({ page })}
              onPageSizeChange={(pageSize) => runSearch({ pageSize, page: 1 })}
            />
          </Paper>
        </>
      )}

      <SaveQueryDialog
        open={saveDialogOpen}
        question={result?.question ?? previewText}
        saving={createSavedQuery.isPending}
        error={createSavedQuery.isError ? 'שמירת השאילתה נכשלה. נסו שוב.' : undefined}
        onClose={() => setSaveDialogOpen(false)}
        onSave={(name, description) => {
          createSavedQuery.mutate(
            { name, description: description || undefined, filterCriteria: criteria },
            { onSuccess: () => setSaveDialogOpen(false) },
          );
        }}
      />
    </Stack>
  );
}
