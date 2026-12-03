import { StyleSheet, View } from 'react-native'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import SectionTitle from '@/ui/components/molecules/SectionTitle'
import StatRow from '@/ui/components/molecules/StatRow'
import ExerciseProgress from '@/ui/components/organisms/ExerciseProgress'
import { colors, radius, space } from '@/ui/theme'

// Progress tab: last 30 days → exercise trend → goals. Ranks live in Rankeds, not here. Props: data
export default function ProgressTab({ data }) {
  const p = progressView(data)
  return (
    <>
      <View style={st.section}>
        <SectionTitle>Last 30 days</SectionTitle>
        <StatRow stats={p.last30} />
      </View>

      <View style={st.section}>
        <SectionTitle>Exercise progress</SectionTitle>
        <ExerciseProgress series={data.exerciseProgress} />
      </View>

      <View style={[st.section, st.last]}>
        <SectionTitle meta={p.goalsMeta}>Goals</SectionTitle>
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
function progressView({ last30, goals }) {
  return {
    last30: [
      ['Sessions', last30.sessions],
      ['Time', `${last30.hours} h`],
      last30.km > 0 && ['Distance', `${last30.km} km`],
    ],
    goalsMeta: `${goals.length} active`,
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
