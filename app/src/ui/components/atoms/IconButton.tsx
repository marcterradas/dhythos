import type { ReactNode } from 'react'
import { Pressable, type StyleProp, type ViewStyle } from 'react-native'
import { colors } from '@/ui/theme'
import Icon, { type IconName } from '@/ui/components/atoms/Icon'

type Props = {
  icon?: IconName
  /** Read by screen readers: the button has no visible text. */
  label: string
  onPress?: () => void
  size?: number
  variant?: 'plain' | 'filled'
  /** Replaces the icon (e.g. a badge-decorated icon). */
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

/** Round tap target around an icon: back, close, header actions. */
export default function IconButton({ icon = 'help', label, onPress, size = 36, variant = 'plain', children, style }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={({ pressed }) => [
        { width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 },
        variant === 'filled' && { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border },
        style,
      ]}
    >
      {children ?? <Icon name={icon} />}
    </Pressable>
  )
}
