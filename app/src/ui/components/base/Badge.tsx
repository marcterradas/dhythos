import { StyleSheet, Text, View } from 'react-native'
import { fs, fw, radius, sport, makeStyles, useColors } from '@/ui/theme'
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
    box: [st.box, { backgroundColor: solid ? c : c + '22' }],
    label: [st.label, { color: solid ? colors.accentInk : c }, solid && st.labelSolid],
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
  box: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
  },
  label: { fontSize: fs.xs, fontWeight: fw.semibold },
  labelSolid: { fontWeight: fw.bold, letterSpacing: 0.5 },
})
