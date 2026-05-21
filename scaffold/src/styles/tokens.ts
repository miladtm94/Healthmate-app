/**
 * Design tokens. Source of truth for non-Tailwind contexts (e.g. SVG charts,
 * email templates). Keep in sync with tailwind.config.ts.
 */

export const colors = {
  canvas: '#FAF7F1',
  ink: '#1F2A24',
  olive: {
    50: '#F2F5EE',
    100: '#E2EAD8',
    200: '#C7D5B1',
    300: '#A7BD89',
    400: '#84A263',
    500: '#5E7F45',
    600: '#3D5A3A', // primary
    700: '#2F4A2E',
    800: '#253C25',
    900: '#1B2E1C',
  },
  terracotta: {
    DEFAULT: '#C2643A',
    soft: '#E8C2A8',
  },
  muted: '#8A9088',
  warning: '#B0522F',
  success: '#3D5A3A',
} as const;

export const radii = {
  sm: '0.5rem',
  md: '0.75rem',
  lg: '1rem',
  xl: '1.25rem',
  xl2: '1.5rem',
} as const;

export const fonts = {
  display: 'var(--font-display, "Fraunces", Georgia, serif)',
  body: 'var(--font-body, "Hanken Grotesk", system-ui, sans-serif)',
} as const;
