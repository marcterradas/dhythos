import type { ReactNode } from 'react'
import { Pressable, Text } from 'react-native'
import { colors, fs, fw, radius } from '@/ui/theme'

const SIZES = { sm: { py: 4, px: 10, f: fs.xs }, md: { py: 6, px: 14, f: fs.sm } }

type Props = {
  children: ReactNode
  active?: boolean
  onPress?: () => void
  size?: keyof typeof SIZES
}

/** Selectable filter/option. Subtle radius, not a pill (brief §2.3). */
export default function Chip({ children, active, onPress, size = 'md' }: Props) {
  const s = SIZES[size]
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={[
        { paddingVertical: s.py, paddingHorizontal: s.px, borderRadius: radius.sm, backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
        active && { backgroundColor: colors.accent, borderColor: colors.accent },
      ]}
    >
      <Text style={{ color: active ? colors.accentInk : colors.textMuted, fontSize: s.f, fontWeight: fw.semibold }}>
        {children}
      </Text>
    </Pressable>
  )
}
