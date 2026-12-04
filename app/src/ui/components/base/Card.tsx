import { StyleSheet, View } from 'react-native'
import { radius, space, makeStyles } from '@/ui/theme'
import type { CardProps as Props } from '@/ui/components/types'

export default function Card({ children, padding = 'md', variant = 'surface' }: Props) {
  const st = useSt()
  return <View style={[st.card, st[`card--${padding}`], st[`card--${variant}`]]}>{children}</View>
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    card: { borderRadius: radius.md, borderWidth: 1 },
    'card--none': { padding: 0, gap: space[3] },
    'card--sm': { padding: space[3], gap: space[3] },
    'card--md': { padding: space[4], gap: space[3] },
    'card--lg': { padding: space[6], gap: space[5] },
    'card--surface': { backgroundColor: colors.surface, borderColor: colors.border },
    'card--elevated': { backgroundColor: colors.bgElevated, borderColor: colors.borderStrong },
    'card--ghost': { backgroundColor: 'transparent', borderColor: colors.border },
    'card--accent': { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  }),
)
