import { useState } from 'react'
import {
  Pressable,
  StyleSheet,
  Text,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import { Link } from 'expo-router'
import { fs, fw, radius, space, touch, makeStyles, useColors, rem } from '@/ui/theme'
import HitArea from '@/ui/components/base/HitArea'
import Icon from '@/ui/components/base/Icon'
import type { ButtonProps as Props } from '@/ui/components/types'

const useVariants = makeStyles(
  colors =>
    ({
      primary: { bg: colors.accent, fg: colors.accentInk, border: colors.accent, icon: 'inverse' },
      secondary: { bg: 'transparent', fg: colors.text, border: colors.borderStrong, icon: 'default' },
      ghost: { bg: 'transparent', fg: colors.textMuted, border: 'transparent', icon: 'muted' },
      danger: { bg: colors.dangerSoft, fg: colors.danger, border: 'transparent', icon: 'danger' },
    }) as const,
)
const SIZES = {
  sm: { h: rem(2.25), px: space[3], f: fs.sm },
  md: { h: touch, px: space[4], f: fs.md },
  lg: { h: rem(3.25), px: space[5], f: fs.lg },
}

type State = Partial<PressableStateCallbackType> & { hovered?: boolean }

function useButton({ href, variant = 'primary', size = 'md', disabled, fill }: Props) {
  const colors = useColors()
  const [linkHovered, setLinkHovered] = useState(false)
  const v = useVariants()[variant]
  const s = SIZES[size]
  const look = ({ pressed, hovered }: State): StyleProp<ViewStyle> => [
    st.button,
    { borderColor: v.border, backgroundColor: hovered && variant !== 'primary' ? colors.surfaceHover : v.bg },
    {
      minHeight: s.h,
      paddingHorizontal: s.px,
      opacity: disabled ? 0.5 : pressed ? 0.7 : hovered && variant === 'primary' ? 0.9 : 1,
    },
    fill && st['button--fill'],
  ]
  return {
    role: href ? ('link' as const) : ('button' as const),
    slop: Math.max(0, (touch - s.h) / 2),
    // expo-router's Link needs a plain style object, so a link tracks hover itself.
    style: href ? StyleSheet.flatten(look({ hovered: linkHovered })) : look,
    onHoverIn: href ? () => setLinkHovered(true) : undefined,
    onHoverOut: href ? () => setLinkHovered(false) : undefined,
    label: { color: v.fg, fontSize: s.f, fontWeight: fw.semibold },
    iconTone: v.icon,
  }
}

export default function Button(props: Props) {
  const b = useButton(props)
  const btn = (
    <Pressable
      onPress={props.onPress}
      disabled={props.disabled}
      accessibilityRole={b.role}
      accessibilityLabel={props.accessibilityLabel}
      hitSlop={b.slop}
      onHoverIn={b.onHoverIn}
      onHoverOut={b.onHoverOut}
      style={b.style}
    >
      <HitArea y={b.slop} />
      {!!props.icon && <Icon name={props.icon} tone={b.iconTone} />}
      <Text style={b.label}>{props.children}</Text>
    </Pressable>
  )
  return props.href ? (
    <Link href={props.href} asChild>
      {btn}
    </Link>
  ) : (
    btn
  )
}

const st = StyleSheet.create({
  button: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: space[2],
    borderWidth: 1,
  },
  'button--fill': { flex: 1 },
})
