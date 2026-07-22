import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import type { LookupItem, SearchCriteria, SegmentByOption } from '../api/types';
import { SEGMENT_OPTIONS } from '../api/types';
import {
  DistrictIcon,
  getDomainVisual,
  getOrganizationTypeIcon,
  getStatusVisual,
} from '../theme/visuals';

interface FilterFormProps {
  districts: LookupItem[];
  organizationTypes: LookupItem[];
  supportDomains: LookupItem[];
  statuses: LookupItem[];
  isLoadingLookups: boolean;
  yearBounds: { min: number; max: number };
  criteria: SearchCriteria;
  onChange: (criteria: SearchCriteria) => void;
  onSubmit: () => void;
  submitting: boolean;
  hideSubmit?: boolean;
}

function byIds(items: LookupItem[], ids?: string[]): LookupItem[] {
  if (!ids?.length) return [];
  const idSet = new Set(ids);
  return items.filter((item) => idSet.has(item.id));
}

/** The filter form driving both the search screen and the "criteria" half of every saved query — every field maps 1:1 onto SearchCriteria. Each dimension gets its own icon system (domain = vivid color, org type / district = muted icon, status = shared with StatusChip) so the same option reads identically everywhere in the app. */
export function FilterForm({
  districts,
  organizationTypes,
  supportDomains,
  statuses,
  isLoadingLookups,
  yearBounds,
  criteria,
  onChange,
  onSubmit,
  submitting,
  hideSubmit,
}: FilterFormProps) {
  if (isLoadingLookups) {
    return (
      <Stack spacing={2}>
        <Skeleton variant="rounded" height={56} />
        <Skeleton variant="rounded" height={56} />
      </Stack>
    );
  }

  const update = (patch: Partial<SearchCriteria>) => onChange({ ...criteria, ...patch });

  return (
    <Stack spacing={2.5}>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' },
        }}
      >
        <Autocomplete
          multiple
          size="small"
          options={supportDomains}
          getOptionLabel={(o) => o.name}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          value={byIds(supportDomains, criteria.supportDomainIds)}
          onChange={(_, value) => update({ supportDomainIds: value.map((v) => v.id) })}
          renderOption={(props, option) => {
            const { key, ...optionProps } = props;
            const { icon: Icon, color } = getDomainVisual(option.code);
            return (
              <Box component="li" key={key} {...optionProps} sx={{ display: 'flex', gap: 1 }}>
                <Icon sx={{ fontSize: 20, color }} />
                {option.name}
              </Box>
            );
          }}
          renderInput={(params) => <TextField {...params} label="תחום תמיכה" placeholder="הכל" />}
        />
        <Autocomplete
          multiple
          size="small"
          options={districts}
          getOptionLabel={(o) => o.name}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          value={byIds(districts, criteria.districtIds)}
          onChange={(_, value) => update({ districtIds: value.map((v) => v.id) })}
          renderOption={(props, option) => {
            const { key, ...optionProps } = props;
            return (
              <Box component="li" key={key} {...optionProps} sx={{ display: 'flex', gap: 1 }}>
                <DistrictIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
                {option.name}
              </Box>
            );
          }}
          renderInput={(params) => <TextField {...params} label="מחוז" placeholder="הכל" />}
        />
        <Autocomplete
          multiple
          size="small"
          options={organizationTypes}
          getOptionLabel={(o) => o.name}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          value={byIds(organizationTypes, criteria.organizationTypeIds)}
          onChange={(_, value) => update({ organizationTypeIds: value.map((v) => v.id) })}
          renderOption={(props, option) => {
            const { key, ...optionProps } = props;
            const Icon = getOrganizationTypeIcon(option.code);
            return (
              <Box component="li" key={key} {...optionProps} sx={{ display: 'flex', gap: 1 }}>
                <Icon sx={{ fontSize: 20, color: 'text.secondary' }} />
                {option.name}
              </Box>
            );
          }}
          renderInput={(params) => <TextField {...params} label="סוג גוף מגיש" placeholder="הכל" />}
        />
        <Autocomplete
          multiple
          size="small"
          options={statuses}
          getOptionLabel={(o) => o.name}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          value={byIds(statuses, criteria.statusIds)}
          onChange={(_, value) => update({ statusIds: value.map((v) => v.id) })}
          renderOption={(props, option) => {
            const { key, ...optionProps } = props;
            const { icon: Icon, color } = getStatusVisual(option.code);
            return (
              <Box component="li" key={key} {...optionProps} sx={{ display: 'flex', gap: 1 }}>
                <Icon sx={{ fontSize: 20, color }} />
                {option.name}
              </Box>
            );
          }}
          renderInput={(params) => <TextField {...params} label="סטטוס בקשה" placeholder="הכל" />}
        />
      </Box>

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr' },
          alignItems: 'center',
        }}
      >
        <TextField
          select
          size="small"
          label="משנת"
          value={criteria.yearFrom ?? yearBounds.min}
          onChange={(e) => update({ yearFrom: Number(e.target.value) })}
        >
          {Array.from({ length: yearBounds.max - yearBounds.min + 1 }, (_, i) => yearBounds.min + i).map(
            (year) => (
              <MenuItem key={year} value={year}>
                {year}
              </MenuItem>
            ),
          )}
        </TextField>
        <TextField
          select
          size="small"
          label="עד שנת"
          value={criteria.yearTo ?? yearBounds.max}
          onChange={(e) => update({ yearTo: Number(e.target.value) })}
        >
          {Array.from({ length: yearBounds.max - yearBounds.min + 1 }, (_, i) => yearBounds.min + i).map(
            (year) => (
              <MenuItem key={year} value={year}>
                {year}
              </MenuItem>
            ),
          )}
        </TextField>
        <TextField
          select
          size="small"
          label="פילוח (לגרף) לפי"
          value={criteria.segmentBy ?? 'year'}
          onChange={(e) => update({ segmentBy: e.target.value as SegmentByOption })}
        >
          {SEGMENT_OPTIONS.map((opt) => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      {!hideSubmit && (
        <Box>
          <Button
            variant="contained"
            size="large"
            startIcon={<SearchRoundedIcon />}
            onClick={onSubmit}
            loading={submitting}
          >
            חפש והצג תוצאות
          </Button>
        </Box>
      )}
    </Stack>
  );
}
