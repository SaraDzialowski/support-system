/** The brand's color family — blue / turquoise / purple carry the UI chrome (buttons, tabs, header); orange / pink are soft, muted accents used sparingly in illustrations and small page touches only — never in gradients, never driving interactive controls. */
export const BRAND = {
  blue: { main: '#2563eb', light: '#60a5fa', dark: '#1d4ed8', tint: '#eef2ff' },
  turquoise: { main: '#06b6d4', light: '#67e8f9', dark: '#0e7490', tint: '#ecfeff' },
  purple: { main: '#7c3aed', light: '#c4b5fd', dark: '#5b21b6', tint: '#f5f3ff' },
  indigo: { main: '#4f46e5', light: '#a5b4fc', dark: '#3730a3' },
  teal: { main: '#0d9488', light: '#5eead4', dark: '#0f766e' },
  orange: { main: '#f59e0b', light: '#fde68a', dark: '#b45309', tint: '#fffbeb' },
  pink: { main: '#f472b6', light: '#fbcfe8', dark: '#be185d', tint: '#fdf2f8' },
} as const;

/** Soft two-tone background wash for hero cards — not used on buttons/tabs. */
export const GRADIENT_HERO = `linear-gradient(135deg, ${BRAND.blue.tint} 0%, ${BRAND.purple.tint} 100%)`;
