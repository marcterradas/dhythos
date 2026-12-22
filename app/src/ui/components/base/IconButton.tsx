import { Pressable, StyleSheet } from 'react-native'
import { touch, makeStyles, rem } from '@/ui/theme'
import HitArea from '@/ui/components/base/HitArea'
import Icon from '@/ui/components/base/Icon'
import type { IconButtonProps as Props, IconSize } from '@/ui/components/types'

const SIZES = {
  sm: { box: rem(2), icon: 'md' },
  md: { box: rem(2.25), icon: 'lg' },
  lg: { box: rem(2.75), icon: 'xl' },
} satisfies Record<string, { box: number; icon: IconSize }>

function useIconButton({ size = 'md', variant = 'plain', disabled }: Props) {
  const st = useSt()
  const s = SIZES[size]
  return {
    icon: s.icon,
    slop: (touch - s.box) / 2,
    style: ({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
      st.iconButton,
      { width: s.box, height: s.box, borderRadius: s.box / 2, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 },
      variant === 'filled' && st['iconButton--filled'],
      hovered && !disabled && st['iconButton--hovered'],
    ],
  }
}

export default function IconButton(props: Props) {
  const b = useIconButton(props)
  return (
    <Pressable
      onPress={props.onPress}
      disabled={props.disabled}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      aria-disabled={!!props.disabled}
      hitSlop={b.slop}
      style={b.style}
    >
      <HitArea y={b.slop} x={b.slop} />
      <Icon name={props.icon} size={b.icon} tone={props.tone} />
    </Pressable>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    iconButton: { alignItems: 'center', justifyContent: 'center' },
    'iconButton--filled': { backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border },
    'iconButton--hovered': { backgroundColor: colors.surfaceHover },
  }),
)
