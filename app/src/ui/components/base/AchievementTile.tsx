import { Pressable, StyleSheet, View } from 'react-native'
import { radius, space, type Tone, makeStyles, rem } from '@/ui/theme'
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

export default function AchievementTile({ a, pinned = false, onPress }: Props) {
  const st = useSt()
  const t = useAchievementTile(a)
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'checkbox' : undefined}
      accessibilityState={onPress ? { checked: pinned } : undefined}
      style={({ pressed }) => [
        st.achievementTile,
        !a.earned && st['achievementTile--locked'],
        a.done && st['achievementTile--done'],
        pinned && st['achievementTile--pinned'],
        pressed && st['achievementTile--pressed'],
      ]}
    >
      {pinned && (
        <View style={st.achievementTile__pin}>
          <Icon name="pin" size="sm" tone="accent" />
        </View>
      )}
      <Icon name={t.icon} size="xl" tone={t.iconTone} />
      <Text variant="dim" tone="default" weight="semibold" align="center" numberOfLines={2}>
        {a.label}
      </Text>
      <View style={st.achievementTile__pips}>
        {t.pips.map((on, i) => (
          <View key={i} style={[st.achievementTile__pip, on && st['achievementTile__pip--on']]} />
        ))}
      </View>
      {!a.done && (
        <View style={st.achievementTile__track}>
          <View style={[st.achievementTile__bar, { width: t.barWidth }]} />
        </View>
      )}
      <Text variant="dim">{t.meta}</Text>
    </Pressable>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    achievementTile: {
      alignItems: 'center',
      gap: space[1],
      padding: space[3],
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.md,
    },
    'achievementTile--locked': { opacity: 0.55 },
    'achievementTile--done': { borderColor: colors.accent, backgroundColor: colors.accentSoft },
    'achievementTile--pinned': { borderColor: colors.accent, borderWidth: 2 },
    'achievementTile--pressed': { opacity: 0.7 },
    achievementTile__pin: { position: 'absolute', top: space[1], right: space[1] },
    achievementTile__pips: { flexDirection: 'row', gap: rem(0.1875) },
    achievementTile__pip: {
      width: rem(0.375),
      height: rem(0.375),
      borderRadius: rem(0.1875),
      backgroundColor: colors.surface2,
      borderWidth: 1,
      borderColor: colors.border,
    },
    'achievementTile__pip--on': { backgroundColor: colors.accent, borderColor: 'transparent' },
    achievementTile__track: {
      width: '100%',
      height: rem(0.1875),
      borderRadius: radius.pill,
      backgroundColor: colors.surface2,
      overflow: 'hidden',
    },
    achievementTile__bar: { height: '100%', backgroundColor: colors.accent },
  }),
)
