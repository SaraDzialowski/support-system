import Chip from '@mui/material/Chip';
import { alpha } from '@mui/material/styles';
import { getStatusVisual } from '../theme/visuals';

/** Status is never conveyed by color alone — every chip pairs an icon with its Hebrew label. Soft tonal style (tinted background + colored text/icon) rather than a solid saturated fill, so a table full of chips stays calm to look at. */
export function StatusChip({ code, label }: { code: string; label: string }) {
  const { icon: Icon, color } = getStatusVisual(code);
  return (
    <Chip
      size="small"
      icon={<Icon style={{ color }} />}
      label={label}
      sx={{
        bgcolor: alpha(color, 0.12),
        color,
        border: '1px solid',
        borderColor: alpha(color, 0.28),
        '& .MuiChip-icon': { color },
      }}
    />
  );
}
