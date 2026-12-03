import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, type PressableStateCallbackType, type StyleProp, type ViewStyle } from 'react-native'
import { Link, type Href } from 'expo-router'
import { colors, fs, fw, radius, space, touch } from '@/ui/theme'

const VARIANTS = {
  primary: { bg: colors.accent, fg: colors.accentInk, border: colors.accent },
  secondary: { bg: 'transparent', fg: colors.text, border: colors.borderStrong },
  ghost: { bg: 'transparent', fg: colors.textMuted, border: 'transparent' },
  danger: { bg: colors.dangerSoft, fg: colors.danger, border: 'transparent' },
}
const SIZES = { sm: { h: 36, px: space[3], f: fs.sm }, md: { h: touch, px: space[4], f: fs.md }, lg: { h: 52, px: space[5], f: fs.lg } }

type Props = {
  /** A string gets styled text; pass your own nodes for icon + label. */
  children: ReactNode
  onPress?: () => void
  /** Navigates (Expo Router Link). Links render the static, unpressed look. */
  href?: Href
  variant?: keyof typeof VARIANTS
  /** `sm` is 36px tall and gets hitSlop up to the 44px touch target. */
  size?: keyof typeof SIZES
  disabled?: boolean
  /** Overrides the label colour. */
  color?: string
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
}

/** Every tappable action that isn't an icon: bordered, bold, ≥ 44px touch target. */
export default function Button({ children, onPress, href, variant = 'primary', size = 'md', disabled, color, style, accessibilityLabel }: Props) {
  const v = VARIANTS[variant]
  const { h, px, f } = SIZES[size]
  const slop = Math.max(0, (touch - h) / 2) || undefined
  const base = ({ pressed, hovered }: Partial<PressableStateCallbackType> & { hovered?: boolean }) => [
    { borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: space[2], borderWidth: 1 } as const,
    { borderColor: v.border, backgroundColor: hovered && variant !== 'primary' ? colors.surfaceHover : v.bg },
    { minHeight: h, paddingHorizontal: px, opacity: disabled ? 0.5 : pressed ? 0.7 : 1 },
    style,
  ]
  const btn = (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={href ? 'link' : 'button'}
      accessibilityLabel={accessibilityLabel}
      hitSlop={slop}
      style={href ? StyleSheet.flatten(base({})) : base}
    >
      {typeof children === 'string'
        ? <Text style={{ color: color ?? v.fg, fontSize: f, fontWeight: fw.semibold }}>{children}</Text>
        : children}
    </Pressable>
  )
  return href ? <Link href={href} asChild>{btn}</Link> : btn
}
