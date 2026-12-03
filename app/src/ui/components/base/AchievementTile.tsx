import { StyleSheet, View } from 'react-native'
import { radius, space, type Tone, makeStyles } from '@/ui/theme'
import Text from '@/ui/components/base/Text'
import Icon from '@/ui/components/base/Icon'
import { useT } from '@/ui/i18n'
import type { AchievementTileProps as Props, Achievement, IconName } from '@/ui/components/types'

function useAchievementTile(a: Achievement) {
  const t = useT()
  return {
    icon: a.earned ? a.icon : ('lock-closed-outline' as IconName),
    iconTone: (a.earned ? 'accent' : 'dim') as Tone,
    pips: Array.from({ length: a.levels }, (_, i) => i < a.level),
    barWidth: `${a.progress * 100}%` as const,
    meta: a.done ? t('achievement.maxed') : a.valueLabel,
  }
}

export default function AchievementTile({ a }: Props) {
  const st = useSt()
  const t = useAchievementTile(a)
  return (
    <View style={[st.ach, !a.earned && st.locked, a.done && st.done]}>
      <Icon name={t.icon} size="xl" tone={t.iconTone} />
      <Text variant="dim" tone="default" weight="semibold" align="center" numberOfLines={2}>
        {a.label}
      </Text>
      <View style={st.pips}>
        {t.pips.map((on, i) => (
          <View key={i} style={[st.pip, on && st.pipOn]} />
        ))}
      </View>
      {!a.done && (
        <View style={st.track}>
          <View style={[st.bar, { width: t.barWidth }]} />
        </View>
      )}
      <Text variant="dim">{t.meta}</Text>
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    ach: {
      alignItems: 'center',
      gap: space[1],
      padding: space[3],
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
    },
    locked: { opacity: 0.55 },
    done: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
    pips: { flexDirection: 'row', gap: 3 },
    pip: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pipOn: { backgroundColor: colors.accent, borderColor: 'transparent' },
    track: { width: '100%', height: 3, borderRadius: 999, backgroundColor: colors.surface2, overflow: 'hidden' },
    bar: { height: '100%', backgroundColor: colors.accent },
  }),
)
