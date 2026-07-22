import FactCheckRounded from '@mui/icons-material/FactCheckRounded';
import PaymentsRounded from '@mui/icons-material/PaymentsRounded';
import TrendingUpRounded from '@mui/icons-material/TrendingUpRounded';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import type { ChartBucket } from '../api/types';
import { BRAND } from '../theme/palette';
import { IconBadge } from './IconBadge';

const currencyFormatter = new Intl.NumberFormat('he-IL', {
  style: 'currency',
  currency: 'ILS',
  maximumFractionDigits: 0,
  notation: 'compact',
});

interface StatTilesProps {
  total: number;
  buckets: ChartBucket[];
}

/** Summary tiles computed from the (unpaginated) chart buckets, so they always reflect the full filtered result set — not just the current table page. */
export function StatTiles({ total, buckets }: StatTilesProps) {
  const totalRequested = buckets.reduce((sum, b) => sum + b.totalRequestedAmount, 0);
  const totalApproved = buckets.reduce((sum, b) => sum + b.totalApprovedAmount, 0);

  const tiles = [
    {
      label: 'סה"כ בקשות תמיכה',
      value: new Intl.NumberFormat('he-IL').format(total),
      icon: FactCheckRounded,
      color: BRAND.blue.main,
    },
    {
      label: 'סה"כ סכום מבוקש',
      value: currencyFormatter.format(totalRequested),
      icon: PaymentsRounded,
      color: BRAND.purple.main,
    },
    {
      label: 'סה"כ סכום מאושר',
      value: currencyFormatter.format(totalApproved),
      icon: TrendingUpRounded,
      color: '#0ca30c',
    },
  ];

  return (
    <Box
      sx={{
        display: 'grid',
        gap: 2,
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
      }}
    >
      {tiles.map((tile) => (
        <Paper
          key={tile.label}
          variant="outlined"
          sx={{
            p: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            transition: 'box-shadow 0.2s, transform 0.2s',
            '&:hover': { boxShadow: 3, transform: 'translateY(-2px)' },
          }}
        >
          <IconBadge icon={tile.icon} color={tile.color} size={44} />
          <Box>
            <Typography variant="body2" color="text.secondary">
              {tile.label}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
              {tile.value}
            </Typography>
          </Box>
        </Paper>
      ))}
    </Box>
  );
}
