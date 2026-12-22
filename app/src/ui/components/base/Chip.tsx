import { Pressable, StyleSheet, Text } from 'react-native'
import { fs, fw, radius, touch, makeStyles, rem } from '@/ui/theme'
import HitArea from '@/ui/components/base/HitArea'
import type { ChipProps as Props } from '@/ui/components/types'

const SIZES = { sm: { h: rem(1.75), px: rem(0.625), f: fs.xs }, md: { h: rem(2.25), px: rem(0.875), f: fs.sm } }

function useChip({ active, size = 'md' }: Props) {
  const st = useSt()
  const s = SIZES[size]
  return {
    slop: (touch - s.h) / 2,
    box: ({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
      st.chip,
      { minHeight: s.h, paddingHorizontal: s.px, opacity: pressed ? 0.7 : 1 },
      hovered && st['chip--hovered'],
      active && st['chip--active'],
    ],
    label: [st.chip__label, { fontSize: s.f }, active && st['chip__label--active']],
  }
}

export default function Chip(props: Props) {
  const c = useChip(props)
  return (
    <Pressable
      onPress={props.onPress}
      accessibilityRole="checkbox"
      aria-checked={!!props.active}
      hitSlop={c.slop}
      style={c.box}
    >
      <HitArea y={c.slop} />
      <Text style={c.label}>{props.children}</Text>
    </Pressable>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    chip: {
      justifyContent: 'center',
      borderRadius: radius.sm,
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.borderStrong,
    },
    'chip--hovered': { backgroundColor: colors.surfaceHover },
    'chip--active': { backgroundColor: colors.accent, borderColor: colors.accent },
    chip__label: { color: colors.textMuted, fontWeight: fw.semibold },
    'chip__label--active': { color: colors.accentInk },
  }),
)
