import type { SvgIconComponent } from '@mui/icons-material';
import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';

interface IconBadgeProps {
  icon: SvgIconComponent;
  color: string;
  size?: number;
}

/** A colored circular badge behind an icon — the recurring "identity" motif used for domains, stat tiles, and the app logo. */
export function IconBadge({ icon: Icon, color, size = 32 }: IconBadgeProps) {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: '50%',
        bgcolor: alpha(color, 0.14),
        color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <Icon sx={{ fontSize: size * 0.58 }} />
    </Box>
  );
}
