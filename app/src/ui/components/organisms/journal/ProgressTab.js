import { StyleSheet, View } from 'react-native'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import SectionTitle from '@/ui/components/molecules/SectionTitle'
import StatRow from '@/ui/components/molecules/StatRow'
import ExerciseProgress from '@/ui/components/organisms/ExerciseProgress'
import { colors, radius, space } from '@/ui/theme'

// Progress tab: last 30 days → exercise trend → goals. Ranks live in Rankeds, not here. Props: data
export default function ProgressTab({ data }) {
  const { last30, goals, exerciseProgress } = data
  return (
    <>
      <View style={st.section}>
        <SectionTitle>Last 30 days</SectionTitle>
        <StatRow stats={[['Sessions', last30.sessions], ['Time', `${last30.hours} h`], last30.km > 0 && ['Distance', `${last30.km} km`]]} />
      </View>

      <View style={st.section}>
        <SectionTitle>Exercise progress</SectionTitle>
        <ExerciseProgress series={exerciseProgress} />
      </View>

      <View style={[st.section, { borderBottomWidth: 0 }]}>
        <SectionTitle meta={`${goals.length} active`}>Goals</SectionTitle>
        {goals.map(g => {
          const pct = Math.round(g.progress * 100)
          return (
            <View key={g.id} style={{ gap: space[2] }}>
              <Row justify="space-between" gap={3}>
                <Text variant="small" style={{ flex: 1 }}>{g.label}</Text>
                <Text variant="small" weight="semibold">{pct}%</Text>
              </Row>
              <View style={st.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }}>
                <View style={[st.fill, { width: `${pct}%` }]} />
              </View>
            </View>
          )
        })}
      </View>
    </>
  )
}

const st = StyleSheet.create({
  section: { gap: space[4], paddingVertical: space[5], borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  track: { height: 4, backgroundColor: colors.surface2, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.accent, borderRadius: radius.pill },
})
