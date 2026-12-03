import { Text as RNText } from 'react-native'
import { colors, fs, fw } from '@/ui/theme'

// Every piece of copy goes through this. Pick a `variant`; `color`/`weight`/`align` tweak it.
// variant: h1 | h2 | h3 | body | small | muted | dim | label | overline | link
const VARIANTS = {
  h1: { color: colors.text, fontSize: fs.xxl, fontWeight: fw.bold, letterSpacing: -0.6 },
  h2: { color: colors.text, fontSize: fs.xl, fontWeight: fw.bold, letterSpacing: -0.3 },
  h3: { color: colors.text, fontSize: fs.lg, fontWeight: fw.semibold, letterSpacing: -0.2 },
  body: { color: colors.text, fontSize: fs.md, lineHeight: 24 },
  small: { color: colors.text, fontSize: fs.sm, lineHeight: 20 },
  muted: { color: colors.textMuted, fontSize: fs.sm, lineHeight: 20 },
  dim: { color: colors.textDim, fontSize: fs.xs },
  label: { color: colors.textMuted, fontSize: fs.sm, fontWeight: fw.medium },
  overline: { color: colors.textDim, fontSize: fs.xs, fontWeight: fw.semibold, letterSpacing: 0.8, textTransform: 'uppercase' },
  link: { color: colors.accent, fontSize: fs.sm, fontWeight: fw.semibold },
}

// Tabular numbers everywhere so weights, times and ranks line up (brief §2.3).
const BASE = { fontVariant: ['tabular-nums'] }

export default function Text({ variant = 'body', color, weight, align, style, ...props }) {
  return (
    <RNText
      style={[BASE, VARIANTS[variant], color && { color }, weight && { fontWeight: fw[weight] }, align && { textAlign: align }, style]}
      {...props}
    />
  )
}
