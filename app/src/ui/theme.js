// Design tokens (rem → px, 1rem = 16). Palette spec: docs/design/design-system.md §2.2.
// Black + cream, no green: neutral greys (no tint), cream text, monochrome accent.
// ponytail: accent = cream; to add a brand colour later, change accent/accentSoft/accentInk only.
export const colors = {
  bg: '#000000',
  bgElevated: '#0a0a0a',
  surface: '#121212',
  surface2: '#1a1a1a',
  surfaceHover: '#242424',
  border: '#222222',
  borderStrong: '#333333',

  text: '#f5f3ee',
  textMuted: '#a3a3a3',
  textDim: '#7d7d7d',

  accent: '#f5f3ee',
  accentSoft: 'rgba(245, 243, 238, 0.10)',
  accentInk: '#000000',
  secondary: '#83b7dd',
  secondarySoft: 'rgba(131, 183, 221, 0.14)',

  success: '#6fcf97',
  warning: '#e4b66b',
  danger: '#e87979',
  rest: '#c084fc',
  mood: '#fb7185',
}

export const sport = {
  strength: '#fb923c',
  cardio: '#f87171',
  yoga: '#c084fc',
  cycling: '#38bdf8',
  running: '#4ade80',
  swimming: '#22d3ee',
}

export const fs = { xs: 12, sm: 14, md: 16, lg: 18, xl: 22, xxl: 28, xxxl: 36 }
export const fw = { regular: '400', medium: '500', semibold: '600', bold: '700', black: '800' }
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48 }
// Brief §2.3: subtle 8–14px radii; pill only for avatars, dots and progress tracks.
export const radius = { sm: 6, md: 10, lg: 14, xl: 20, pill: 999 }

// Content column max width on web/tablet.
export const layoutMax = 720
// Breakpoints (px): `wide` = sidebar nav instead of bottom bar, `rail` = Home right rail.
export const bp = { wide: 1024, rail: 1200 }

export const sportColor = id => sport[id] || colors.accent
