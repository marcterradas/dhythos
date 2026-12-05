import { StyleSheet, Text, View } from 'react-native'
import { fs, fw, radius, sport, makeStyles, useColors, rem } from '@/ui/theme'
import Icon from '@/ui/components/base/Icon'
import type { BadgeProps as Props } from '@/ui/components/types'

const useBadgeTones = makeStyles(colors => ({
  neutral: colors.textMuted,
  accent: colors.accent,
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
  mood: colors.mood,
  ...sport,
}))

function useBadge({ tone = 'neutral', variant = 'soft' }: Props) {
  const colors = useColors()
  const TONES = useBadgeTones()
  const c = TONES[tone] ?? colors.textMuted
  const solid = variant === 'solid'
  return {
    box: [st.badge, { backgroundColor: solid ? c : c + '22' }],
    label: [st.badge__label, { color: solid ? colors.accentInk : c }, solid && st['badge__label--solid']],
  }
}

export default function Badge(props: Props) {
  const b = useBadge(props)
  return (
    <View style={b.box}>
      {!!props.icon && <Icon name={props.icon} size="xs" tone="muted" />}
      <Text style={b.label}>{props.children}</Text>
    </View>
  )
}

const st = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: rem(0.25),
    paddingVertical: rem(0.125),
    paddingHorizontal: rem(0.5),
    borderRadius: radius.sm,
  },
  badge__label: { fontSize: fs.xs, fontWeight: fw.semibold },
  'badge__label--solid': { fontWeight: fw.bold, letterSpacing: 0.5 },
})
