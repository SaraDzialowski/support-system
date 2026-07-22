import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useDistricts, useOrganizationTypes, useRequestStatuses, useSupportDomains } from '../api/lookups';
import { previewQuestion } from '../api/supportRequests';
import type { SavedQuery, SearchCriteria } from '../api/types';
import { FilterForm } from './FilterForm';
import { QuestionCard } from './QuestionCard';

interface SavedQueryEditDialogProps {
  open: boolean;
  savedQuery: SavedQuery | null;
  onClose: () => void;
  onSave: (input: { name: string; description: string; filterCriteria: SearchCriteria }) => void;
  saving: boolean;
  error?: string;
}

export function SavedQueryEditDialog({
  open,
  savedQuery,
  onClose,
  onSave,
  saving,
  error,
}: SavedQueryEditDialogProps) {
  const districtsQuery = useDistricts();
  const organizationTypesQuery = useOrganizationTypes();
  const supportDomainsQuery = useSupportDomains();
  const statusesQuery = useRequestStatuses();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [criteria, setCriteria] = useState<SearchCriteria>({ segmentBy: 'year' });
  const [previewText, setPreviewText] = useState('');

  useEffect(() => {
    if (savedQuery) {
      setName(savedQuery.name);
      setDescription(savedQuery.description ?? '');
      setCriteria(savedQuery.filterCriteria);
      setPreviewText(savedQuery.generatedQuestion);
    }
  }, [savedQuery]);

  useEffect(() => {
    if (!open) return;
    const handle = setTimeout(() => {
      previewQuestion(criteria).then(setPreviewText);
    }, 300);
    return () => clearTimeout(handle);
  }, [open, criteria]);

  const isLoadingLookups =
    districtsQuery.isLoading ||
    organizationTypesQuery.isLoading ||
    supportDomainsQuery.isLoading ||
    statusesQuery.isLoading;

  const yearFrom = criteria.yearFrom ?? 2000;
  const yearTo = criteria.yearTo ?? new Date().getFullYear();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>עריכת שאילתה שמורה</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <TextField label="שם השאילתה" value={name} onChange={(e) => setName(e.target.value)} required fullWidth />
          <TextField
            label="תיאור (אופציונלי)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            minRows={2}
          />
          <FilterForm
            districts={districtsQuery.data ?? []}
            organizationTypes={organizationTypesQuery.data ?? []}
            supportDomains={supportDomainsQuery.data ?? []}
            statuses={statusesQuery.data ?? []}
            isLoadingLookups={isLoadingLookups}
            yearBounds={{ min: Math.min(yearFrom, 2000), max: Math.max(yearTo, new Date().getFullYear()) }}
            criteria={criteria}
            onChange={setCriteria}
            onSubmit={() => undefined}
            submitting={false}
            hideSubmit
          />
          <QuestionCard question={previewText} />
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>ביטול</Button>
        <Button
          variant="contained"
          disabled={!name.trim()}
          loading={saving}
          onClick={() => onSave({ name: name.trim(), description: description.trim(), filterCriteria: criteria })}
        >
          שמירת שינויים
        </Button>
      </DialogActions>
    </Dialog>
  );
}
