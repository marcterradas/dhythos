import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { colors, fs, radius, space } from '@/ui/theme'
import Text from '@/ui/components/atoms/Text'
import Icon, { type IconName } from '@/ui/components/atoms/Icon'

const copy = { maxed: 'Maxed out' }

/** The fields of `achievementsFrom()` (shared/domain/achievements) the tile reads. */
export type Achievement = {
  icon: IconName
  label: string
  valueLabel: string
  earned: boolean
  done: boolean
  level: number
  levels: number
  /** 0..1 towards the next level. */
  progress: number
}

type Props = {
  a: Achievement
  /** Lets the parent size the tile inside its grid. */
  style?: StyleProp<ViewStyle>
}

function useAchievementTile(a: Achievement) {
  return {
    icon: a.earned ? a.icon : 'lock-closed-outline' as IconName,
    iconColor: a.earned ? colors.accent : colors.textDim,
    pips: Array.from({ length: a.levels }, (_, i) => i < a.level),
    barWidth: `${a.progress * 100}%` as const,
    meta: a.done ? copy.maxed : a.valueLabel,
  }
}

export default function AchievementTile({ a, style }: Props) {
  const t = useAchievementTile(a)
  return (
    <View style={[st.ach, !a.earned && st.locked, a.done && st.done, style]}>
      <Icon name={t.icon} size={24} color={t.iconColor} />
      <Text variant="dim" color={colors.text} weight="semibold" align="center" numberOfLines={2}>{a.label}</Text>
      <View style={st.pips}>
        {t.pips.map((on, i) => <View key={i} style={[st.pip, on && st.pipOn]} />)}
      </View>
      {!a.done && <View style={st.track}><View style={[st.bar, { width: t.barWidth }]} /></View>}
      <Text variant="dim" style={st.meta}>{t.meta}</Text>
    </View>
  )
}

const st = StyleSheet.create({
  ach: {
    alignItems: 'center', gap: space[1], padding: space[3],
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
  },
  locked: { opacity: 0.55 },
  done: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  pips: { flexDirection: 'row', gap: 3 },
  pip: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border },
  pipOn: { backgroundColor: colors.accent, borderColor: 'transparent' },
  track: { width: '100%', height: 3, borderRadius: 999, backgroundColor: colors.surface2, overflow: 'hidden' },
  bar: { height: '100%', backgroundColor: colors.accent },
  meta: { fontSize: fs.xs, fontVariant: ['tabular-nums'] },
})
