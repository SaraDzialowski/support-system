import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import type { ChartBucket } from '../api/types';
import { BRAND } from '../theme/palette';
import { EmptyResultsIllustration } from './illustrations';

type Metric = 'count' | 'totalRequestedAmount' | 'totalApprovedAmount';

const METRIC_LABEL: Record<Metric, string> = {
  count: 'מספר בקשות',
  totalRequestedAmount: 'סכום מבוקש (₪)',
  totalApprovedAmount: 'סכום מאושר (₪)',
};

const CHART_BLUE = BRAND.blue.main;

function formatValue(value: number, metric: Metric): string {
  if (metric === 'count') return String(value);
  return new Intl.NumberFormat('he-IL', { maximumFractionDigits: 0 }).format(value);
}

function ChartTooltip({
  active,
  payload,
  metric,
}: {
  active?: boolean;
  payload?: { payload: ChartBucket }[];
  metric: Metric;
}) {
  if (!active || !payload?.length) return null;
  const bucket = payload[0].payload;
  return (
    <Box
      sx={{
        bgcolor: '#ffffff',
        border: '1px solid #e3e4f5',
        borderRadius: 1.5,
        px: 1.5,
        py: 1,
        boxShadow: '0 2px 8px rgba(37,41,89,0.12)',
      }}
    >
      <Typography variant="body2" sx={{ fontWeight: 700 }}>
        {bucket.label}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {METRIC_LABEL[metric]}:{' '}
        <Typography component="span" sx={{ fontWeight: 700, color: 'text.primary' }}>
          {formatValue(bucket[metric], metric)}
        </Typography>
      </Typography>
    </Box>
  );
}

/** Single-series magnitude-by-category bar chart — one metric at a time (never two y-axes), color follows the app's single brand blue. */
export function ResultsChart({ buckets, segmentLabel }: { buckets: ChartBucket[]; segmentLabel: string }) {
  const [metric, setMetric] = useState<Metric>('count');

  if (buckets.length === 0) {
    return (
      <Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
          פילוח לפי {segmentLabel}
        </Typography>
        <Stack
          spacing={1}
          sx={{ alignItems: 'center', height: 220, justifyContent: 'center', color: 'text.secondary' }}
        >
          <EmptyResultsIllustration size={100} />
          <Typography>אין נתונים להצגה בגרף עבור הסינון שנבחר.</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          פילוח לפי {segmentLabel}
        </Typography>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={metric}
          onChange={(_, value: Metric | null) => value && setMetric(value)}
          sx={{
            '& .MuiToggleButton-root.Mui-selected': {
              bgcolor: alpha(BRAND.turquoise.main, 0.14),
              color: BRAND.turquoise.dark,
              '&:hover': { bgcolor: alpha(BRAND.turquoise.main, 0.2) },
            },
          }}
        >
          <ToggleButton value="count">מספר בקשות</ToggleButton>
          <ToggleButton value="totalRequestedAmount">סכום מבוקש</ToggleButton>
          <ToggleButton value="totalApprovedAmount">סכום מאושר</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Box dir="ltr" sx={{ width: '100%', height: 320 }}>
        <ResponsiveContainer>
          <BarChart data={buckets} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
            <CartesianGrid vertical={false} stroke="#e1e0d9" />
            <XAxis
              dataKey="label"
              tick={{ fill: '#898781', fontSize: 12 }}
              axisLine={{ stroke: '#c3c2b7' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#898781', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={56}
              tickFormatter={(value: number) => formatValue(value, metric)}
            />
            <Tooltip
              content={<ChartTooltip metric={metric} />}
              cursor={{ fill: 'rgba(42,120,214,0.08)' }}
              position={{ y: 0 }}
              isAnimationActive={false}
            />
            <Bar dataKey={metric} fill={CHART_BLUE} radius={[4, 4, 0, 0]} maxBarSize={56} />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
}
