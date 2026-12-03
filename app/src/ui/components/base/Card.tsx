import { StyleSheet, View } from 'react-native'
import { colors, radius, space } from '@/ui/theme'
import type { CardProps as Props } from '@/ui/components/types'

const PADDINGS = StyleSheet.create({
  none: { padding: 0, gap: space[3] },
  sm: { padding: space[3], gap: space[3] },
  md: { padding: space[4], gap: space[3] },
  lg: { padding: space[6], gap: space[5] },
})
const VARIANTS = StyleSheet.create({
  surface: { backgroundColor: colors.surface, borderColor: colors.border },
  elevated: { backgroundColor: colors.bgElevated, borderColor: colors.borderStrong },
  ghost: { backgroundColor: 'transparent', borderColor: colors.border },
  accent: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
})

export default function Card({ children, padding = 'md', variant = 'surface' }: Props) {
  return <View style={[st.card, PADDINGS[padding], VARIANTS[variant]]}>{children}</View>
}

const st = StyleSheet.create({
  card: { borderRadius: radius.md, borderWidth: 1 },
})
