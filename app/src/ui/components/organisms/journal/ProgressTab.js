import { StyleSheet, View } from 'react-native'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import SectionTitle from '@/ui/components/base/SectionTitle'
import StatRow from '@/ui/components/base/StatRow'
import ExerciseProgress from '@/ui/components/organisms/ExerciseProgress'
import { colors, radius, space } from '@/ui/theme'
import { useT } from '@/ui/i18n'

// Progress tab: last 30 days → exercise trend → goals. Ranks live in Rankeds, not here. Props: data
export default function ProgressTab({ data }) {
  const t = useT()
  const p = progressView(data, t)
  return (
    <>
      <View style={st.section}>
        <SectionTitle>{t('progress.last30')}</SectionTitle>
        <StatRow stats={p.last30} />
      </View>

      <View style={st.section}>
        <SectionTitle>{t('progress.exercise')}</SectionTitle>
        <ExerciseProgress series={data.exerciseProgress} />
      </View>

      <View style={[st.section, st.last]}>
        <SectionTitle meta={p.goalsMeta}>{t('progress.goals')}</SectionTitle>
        {p.goals.map(g => (
          <View key={g.id} style={{ gap: space[2] }}>
            <Row justify="space-between" gap={3}>
              <Text variant="small" fill>
                {g.label}
              </Text>
              <Text variant="small" weight="semibold">
                {g.pctLabel}
              </Text>
            </Row>
            <View
              style={st.track}
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: 100, now: g.pct }}
            >
              <View style={[st.fill, { width: g.pctLabel }]} />
            </View>
          </View>
        ))}
      </View>
    </>
  )
}

// Progress tab, display-ready: 30-day totals (distance only if any) and goals as percentages.
function progressView({ last30, goals }, t) {
  return {
    last30: [
      [t('stat.sessions'), last30.sessions],
      [t('stat.time'), t('count.hours', { count: last30.hours })],
      last30.km > 0 && [t('stat.distance'), `${last30.km} km`],
    ],
    goalsMeta: t('progress.active', { count: goals.length }),
    goals: goals.map(g => ({ ...g, pct: Math.round(g.progress * 100), pctLabel: `${Math.round(g.progress * 100)}%` })),
  }
}

const st = StyleSheet.create({
  last: { borderBottomWidth: 0 },
  section: {
    gap: space[4],
    paddingVertical: space[5],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  track: { height: 4, backgroundColor: colors.surface2, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.accent, borderRadius: radius.pill },
})
