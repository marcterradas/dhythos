import { useSyncExternalStore } from 'react'
import { useColorScheme } from 'react-native'
// Design tokens. Palette spec: docs/design/design-system.md §2.2.
// Dark: black + cream, neutral greys (no tint), monochrome accent. Light: paper + ink, same roles inverted.
// ponytail: accent = cream; to add a brand colour later, change accent/accentSoft/accentInk only.
// Tokens in three layers (same shape as the portfolio's tokens.css):
// 1. primitives: raw palette, base size, ratio. 2. derived: modular type scale + rem() for every size.
// 3. semantic: what components use (`colors.text`, `fs.md`, `space[4]`). Re-theme by changing layer 3 only.
// Mobile first: body = rem(1), nothing under fs.xs, touch targets ≥ `touch`. Sizes are relative: rem(), never raw numbers.

// 1. Primitives
const palette = {
  black: '#000000',
  ink: '#0a0a0a',
  gray900: '#121212',
  gray850: '#1a1a1a',
  gray800: '#242424',
  gray750: '#222222',
  gray700: '#333333',
  gray600: '#555555',
  gray500: '#5e5e5e',
  gray400: '#8c8c8c',
  gray300: '#a3a3a3',
  stone300: '#cfcbc2',
  stone200: '#e2dfd8',
  stone150: '#e9e7e1',
  stone100: '#f0eee9',
  paper: '#faf9f6',
  white: '#ffffff',
  cream: '#f5f3ee',
  blue: '#83b7dd',
  blueDeep: '#27608a',
  green: '#6fcf97',
  greenDeep: '#1a6539',
  amber: '#e4b66b',
  amberDeep: '#7a4e00',
  red: '#e87979',
  redDeep: '#a32828',
  violet: '#c084fc',
  violetDeep: '#7138ba',
  rose: '#fb7185',
  roseDeep: '#a82341',
}
const baseSize = 16
const ratio = 1.125

// 2. Derived: step n of the modular scale = baseSize · ratio^n.
const step = (n: number) => Math.round(baseSize * ratio ** n)
/**
 * Relative size, like CSS `rem`: `rem(1)` = baseSize. Every width, height, gap, padding, margin and radius goes
 * through it (or a token built on it), never a raw number. React Native has no `rem` unit, so it returns dp.
 */
export const rem = (n: number) => baseSize * n

// 3. Semantic: one set per theme, same keys. Components read them via useColors() / makeStyles().
const dark = {
  bg: palette.black,
  bgElevated: palette.ink,
  surface: palette.gray900,
  surface2: palette.gray850,
  surfaceHover: palette.gray800,
  border: palette.gray750,
  borderStrong: palette.gray700,

  text: palette.cream,
  textMuted: palette.gray300,
  textDim: palette.gray400,

  accent: palette.cream,
  accentSoft: 'rgba(245, 243, 238, 0.10)',
  accentInk: palette.black,
  secondary: palette.blue,
  secondarySoft: 'rgba(131, 183, 221, 0.14)',

  success: palette.green,
  warning: palette.amber,
  danger: palette.red,
  dangerSoft: 'rgba(232, 121, 121, 0.14)',
  rest: palette.violet,
  mood: palette.rose,
  scrim: 'rgba(0, 0, 0, 0.6)',

  sport: {
    strength: '#fb923c',
    cardio: '#f87171',
    yoga: '#c084fc',
    cycling: '#38bdf8',
    running: '#4ade80',
    swimming: '#22d3ee',
  },
}
export type Colors = typeof dark

const light: Colors = {
  bg: palette.paper,
  bgElevated: palette.white,
  surface: palette.stone100,
  surface2: palette.stone150,
  surfaceHover: palette.stone200,
  border: palette.stone150,
  borderStrong: palette.stone300,

  text: palette.ink,
  textMuted: palette.gray600,
  textDim: palette.gray500,

  accent: palette.ink,
  accentSoft: 'rgba(10, 10, 10, 0.06)',
  accentInk: palette.cream,
  secondary: palette.blueDeep,
  secondarySoft: 'rgba(39, 96, 138, 0.12)',

  success: palette.greenDeep,
  warning: palette.amberDeep,
  danger: palette.redDeep,
  dangerSoft: 'rgba(163, 40, 40, 0.10)',
  rest: palette.violetDeep,
  mood: palette.roseDeep,
  scrim: 'rgba(0, 0, 0, 0.4)',

  // Darker than in dark: a sport tag's label must read (4.5:1) on its own tint.
  sport: {
    strength: '#923e06',
    cardio: '#a82a2a',
    yoga: '#7a35b8',
    cycling: '#07598a',
    running: '#146534',
    swimming: '#0b5c70',
  },
}

export const palettes = { dark, light }
export type Scheme = keyof typeof palettes
export type ThemePref = 'system' | Scheme
export const THEMES: ThemePref[] = ['system', 'light', 'dark']

let pref: ThemePref = 'system'
const listeners = new Set<() => void>()
const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => listeners.delete(f)
}

// ponytail: in-memory only, resets to 'system' on reload. Persist with the Settings store.
export function setTheme(p: ThemePref) {
  pref = p
  listeners.forEach(f => f())
}

export const useThemePref = () => useSyncExternalStore(subscribe, () => pref)

/** Active scheme: the user's choice, or the device's when 'system' (dark if the device doesn't say). */
export function useScheme(): Scheme {
  const device = useColorScheme()
  const p = useThemePref()
  return p === 'system' ? (device === 'light' ? 'light' : 'dark') : p
}

/** `const colors = useColors()`: the active theme's colours; re-renders on theme change. */
export const useColors = () => palettes[useScheme()]

/**
 * Module-level themed styles: `const useSt = makeStyles(c => StyleSheet.create({ … c.text … }))`,
 * then `const st = useSt()` inside the component. Built once per theme.
 */
export function makeStyles<T>(build: (c: Colors) => T) {
  const cache = new Map<Colors, T>()
  return () => {
    const c = useColors()
    if (!cache.has(c)) cache.set(c, build(c))
    return cache.get(c) as T
  }
}

// Foreground colours a Text/Icon may take: components pick a tone, never a raw colour.
export const tonesOf = (c: Colors) => ({
  default: c.text,
  muted: c.textMuted,
  dim: c.textDim,
  accent: c.accent,
  inverse: c.accentInk,
  success: c.success,
  warning: c.warning,
  danger: c.danger,
})
export const useTones = makeStyles(tonesOf)
export type Tone = keyof ReturnType<typeof tonesOf>

// Rankeds tiers (brief §7.2). Never the only cue: emblems also differ in shape + glyph and carry a text label.
export const rank = {
  initiate: '#8a8f98',
  bronze: '#c4834f',
  silver: '#c9ced6',
  gold: '#e4b66b',
  diamond: '#8fd3f4',
  titan: '#b38cff',
  unranked: '#5b5f66',
} as const

// 13 · 14 · 16 · 18 · 23 · 29 · 36. xs is the floor: never hard-code a smaller fontSize.
export const fs = { xs: step(-2), sm: step(-1), md: step(0), lg: step(1), xl: step(3), xxl: step(5), xxxl: step(7) }
export const fw = { regular: '400', medium: '500', semibold: '600', bold: '700', black: '800' } as const
const SPACE_STEPS = [1, 2, 3, 4, 5, 6, 8, 10, 12] as const
export type SpaceKey = (typeof SPACE_STEPS)[number]
export const space = Object.fromEntries(SPACE_STEPS.map(n => [n, rem(n / 4)])) as Record<SpaceKey, number>
// Minimum height of anything tappable (Apple HIG / Material: 44–48).
export const touch = rem(2.75)
// Brief §2.3: subtle 8–14px radii; pill only for avatars, dots and progress tracks.
export const radius = { sm: rem(0.375), md: rem(0.625), lg: rem(0.875), xl: rem(1.25), pill: 999 }

// Content column max width on web/tablet.
export const layoutMax = rem(45)
// Two-column pages (Journal) from bp.split up.
export const layoutSplit = rem(68)
// Breakpoints: `wide` = sidebar nav instead of bottom bar, `split` = room for two columns next to the sidebar.
export const bp = { wide: rem(64), split: rem(80) }

export const sportColor = (id: string, c: Colors) => c.sport[id as keyof Colors['sport']] || c.accent
