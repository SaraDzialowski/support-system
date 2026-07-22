import { alpha } from '@mui/material/styles';
import type { SxProps, Theme } from '@mui/material/styles';

/** A colored circular "tonal" background for icon buttons — tinted at rest, deeper on hover — instead of a bare unstyled icon. */
export function tonalIconButtonSx(color: string): SxProps<Theme> {
  return {
    width: 40,
    height: 40,
    flexShrink: 0,
    bgcolor: alpha(color, 0.1),
    color,
    transition: 'background-color 0.15s, transform 0.15s',
    '&:hover': { bgcolor: alpha(color, 0.2), transform: 'translateY(-1px)' },
  };
}

/** A colored tonal "pill" for Chip components — tinted background + matching border/text, deeper tint and a slight lift on hover. Used for clickable suggestion chips and matched-term tags instead of a bare outlined chip. */
export function tonalChipSx(color: string): SxProps<Theme> {
  return {
    bgcolor: alpha(color, 0.1),
    color,
    borderColor: alpha(color, 0.3),
    fontWeight: 600,
    transition: 'background-color 0.15s, transform 0.15s',
    '&:hover': { bgcolor: alpha(color, 0.18), transform: 'translateY(-1px)' },
  };
}
