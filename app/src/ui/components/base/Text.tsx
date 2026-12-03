import { Text as RNText, StyleSheet } from 'react-native'
import { fs, fw, makeStyles, useTones } from '@/ui/theme'
import type { TextProps as Props } from '@/ui/components/types'

const useVariants = makeStyles(colors =>
  StyleSheet.create({
    h1: { color: colors.text, fontSize: fs.xxl, fontWeight: fw.bold, letterSpacing: -0.6 },
    h2: { color: colors.text, fontSize: fs.xl, fontWeight: fw.bold, letterSpacing: -0.3 },
    h3: { color: colors.text, fontSize: fs.lg, fontWeight: fw.semibold, letterSpacing: -0.2 },
    body: { color: colors.text, fontSize: fs.md, lineHeight: 24 },
    small: { color: colors.text, fontSize: fs.sm, lineHeight: 20 },
    muted: { color: colors.textMuted, fontSize: fs.sm, lineHeight: 20 },
    dim: { color: colors.textDim, fontSize: fs.xs },
    label: { color: colors.textMuted, fontSize: fs.sm, fontWeight: fw.medium },
    overline: {
      color: colors.textDim,
      fontSize: fs.xs,
      fontWeight: fw.semibold,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
    },
  }),
)

const st = StyleSheet.create({
  base: { fontVariant: ['tabular-nums'] },
  fill: { flex: 1, minWidth: 0 },
})

export default function Text({ variant = 'body', tone, weight, align, fill, ...props }: Props) {
  const tones = useTones()
  const VARIANTS = useVariants()
  return (
    <RNText
      style={[
        st.base,
        VARIANTS[variant],
        tone && { color: tones[tone] },
        weight && { fontWeight: fw[weight] },
        align && { textAlign: align },
        fill && st.fill,
      ]}
      {...props}
    />
  )
}
