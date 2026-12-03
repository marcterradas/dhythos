import type { ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { colors, radius, space } from '@/ui/theme'

const PADDINGS = { none: 0, sm: space[3], md: space[4], lg: space[6] }
const VARIANTS = {
  surface: { backgroundColor: colors.surface, borderColor: colors.border },
  elevated: { backgroundColor: colors.bgElevated, borderColor: colors.borderStrong },
  ghost: { backgroundColor: 'transparent', borderColor: colors.border },
  accent: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
}

type Props = {
  children?: ReactNode
  padding?: keyof typeof PADDINGS
  variant?: keyof typeof VARIANTS
  style?: StyleProp<ViewStyle>
}

export default function Card({ children, padding = 'md', variant = 'surface', style }: Props) {
  return (
    <View style={[{ borderRadius: radius.md, borderWidth: 1, gap: space[3], padding: PADDINGS[padding] }, VARIANTS[variant], style]}>
      {children}
    </View>
  )
}
