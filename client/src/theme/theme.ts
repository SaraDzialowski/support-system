import { createTheme } from '@mui/material/styles';
import { heIL } from '@mui/material/locale';
import { BRAND } from './palette';

/** Blue / turquoise / purple brand system. Solid colors throughout the interactive chrome (buttons, tabs, header) — no gradients there; orange/pink accents live only in illustrations and small decorative touches. */
export const theme = createTheme(
  {
    direction: 'rtl',
    palette: {
      mode: 'light',
      primary: {
        main: BRAND.blue.main,
        light: BRAND.blue.light,
        dark: BRAND.blue.dark,
        contrastText: '#ffffff',
      },
      secondary: {
        main: BRAND.purple.main,
        light: BRAND.purple.light,
        dark: BRAND.purple.dark,
        contrastText: '#ffffff',
      },
      success: { main: '#0ca30c' },
      warning: { main: '#c98500' },
      error: { main: '#d03b3b' },
      info: { main: BRAND.turquoise.dark },
      background: {
        default: '#f5f6fd',
        paper: '#ffffff',
      },
      text: {
        primary: '#1a1a2e',
        secondary: '#5b5b76',
      },
      divider: '#e3e4f5',
    },
    shape: {
      borderRadius: 14,
    },
    typography: {
      fontFamily: '"Heebo", "Segoe UI", system-ui, sans-serif',
      h1: { fontWeight: 800 },
      h2: { fontWeight: 800 },
      h3: { fontWeight: 800 },
      h4: { fontWeight: 800 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
      button: { fontWeight: 600 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: '#f5f6fd',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: 'none' },
          outlined: {
            borderColor: '#e3e4f5',
            boxShadow: '0 1px 3px 0 rgba(37,41,89,0.06), 0 1px 2px -1px rgba(37,41,89,0.06)',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: 'none',
            borderBottom: '1px solid #e3e4f5',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: ({ ownerState }) => ({
            borderRadius: 10,
            textTransform: 'none',
            fontWeight: 600,
            ...(ownerState.variant === 'contained' &&
              ownerState.color === 'primary' && {
                boxShadow: '0 4px 14px 0 rgba(37,99,235,0.24)',
                '&:hover': { boxShadow: '0 6px 18px 0 rgba(37,99,235,0.3)' },
              }),
          }),
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 700, borderRadius: 8 },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 700,
            backgroundColor: '#f5f6fd',
            whiteSpace: 'nowrap',
          },
        },
      },
      MuiTooltip: {
        defaultProps: {
          arrow: true,
        },
      },
    },
  },
  heIL,
);
