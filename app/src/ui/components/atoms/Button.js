import { Pressable, StyleSheet, Text } from 'react-native'
import { Link } from 'expo-router'
import { colors, fs, fw, radius, space, touch } from '@/ui/theme'

// Every tappable action that isn't an icon: bordered, bold, ≥ 36px tall (sm gets hitSlop up to 44).
// variant: primary | secondary | ghost | danger. size: sm | md | lg. `href` navigates (Expo Router Link).
// String children get styled text; pass `icon` children yourself for icon + label.
const BTN = {
  primary: { bg: colors.accent, fg: colors.accentInk, border: colors.accent },
  secondary: { bg: 'transparent', fg: colors.text, border: colors.borderStrong },
  ghost: { bg: 'transparent', fg: colors.textMuted, border: 'transparent' },
  danger: { bg: colors.dangerSoft, fg: colors.danger, border: 'transparent' },
}
const SIZE = { sm: [36, space[3], fs.sm], md: [touch, space[4], fs.md], lg: [52, space[5], fs.lg] }

export default function Button({ children, onPress, href, variant = 'primary', size = 'md', disabled, color, style, accessibilityLabel }) {
  const v = BTN[variant]
  const [h, px, f] = SIZE[size]
  // Expo Router's Link (asChild) needs one flat style object, so links get the static (unpressed) look.
  const base = ({ pressed, hovered }) => [
    { borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: space[2], borderWidth: 1 },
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
      hitSlop={(touch - h) / 2 > 0 ? (touch - h) / 2 : undefined}
      style={href ? StyleSheet.flatten(base({})) : base}
    >
      {typeof children === 'string'
        ? <Text style={{ color: color ?? v.fg, fontSize: f, fontWeight: fw.semibold }}>{children}</Text>
        : children}
    </Pressable>
  )
  return href ? <Link href={href} asChild>{btn}</Link> : btn
}
