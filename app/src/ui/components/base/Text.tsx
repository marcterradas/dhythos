import { Text as RNText, StyleSheet } from 'react-native'
import { fs, fw, makeStyles, useTones } from '@/ui/theme'
import type { TextProps as Props } from '@/ui/components/types'

const useSt = makeStyles(colors =>
  StyleSheet.create({
    text: { fontVariant: ['tabular-nums'] },
    'text--h1': { color: colors.text, fontSize: fs.xxl, fontWeight: fw.bold, letterSpacing: -0.6 },
    'text--h2': { color: colors.text, fontSize: fs.xl, fontWeight: fw.bold, letterSpacing: -0.3 },
    'text--h3': { color: colors.text, fontSize: fs.lg, fontWeight: fw.semibold, letterSpacing: -0.2 },
    'text--body': { color: colors.text, fontSize: fs.md, lineHeight: 24 },
    'text--small': { color: colors.text, fontSize: fs.sm, lineHeight: 20 },
    'text--muted': { color: colors.textMuted, fontSize: fs.sm, lineHeight: 20 },
    'text--dim': { color: colors.textDim, fontSize: fs.xs },
    'text--label': { color: colors.textMuted, fontSize: fs.sm, fontWeight: fw.medium },
    'text--overline': {
      color: colors.textDim,
      fontSize: fs.xs,
      fontWeight: fw.semibold,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
    },
    'text--fill': { flex: 1, minWidth: 0 },
  }),
)

export default function Text({ variant = 'body', tone, weight, align, fill, ...props }: Props) {
  const tones = useTones()
  const st = useSt()
  return (
    <RNText
      style={[
        st.text,
        st[`text--${variant}`],
        tone && { color: tones[tone] },
        weight && { fontWeight: fw[weight] },
        align && { textAlign: align },
        fill && st['text--fill'],
      ]}
      {...props}
    />
  )
}
