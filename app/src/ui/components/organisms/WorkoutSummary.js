import { StyleSheet, View } from 'react-native'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import ExerciseTable from '@/ui/components/molecules/ExerciseTable'
import StatRow from '@/ui/components/molecules/StatRow'
import { useWorkoutSummary } from '@/ui/hooks/useWorkoutSummary'
import { colors, radius, space } from '@/ui/theme'

// The workout is the post: always fully visible, never collapsed. Media comes after, smaller.
export default function WorkoutSummary({ post }) {
  const w = useWorkoutSummary(post)
  return (
    <View style={{ gap: space[3] }}>
      <StatRow stats={w.stats} />
      <ExerciseTable exercises={w.exercises} kg />
      {w.splits.length > 0 && (
        <View style={st.table}>
          <Row gap={2}>
            <View style={st.km}>
              <Text variant="overline">Km</Text>
            </View>
            <Text variant="overline" fill>
              Pace
            </Text>
          </Row>
          {w.splits.map(x => (
            <Row key={x.key} gap={2}>
              <View style={st.km}>
                <Text variant="small">{x.km}</Text>
              </View>
              <View style={st.pace}>
                <Text variant="small" tone={x.tone}>
                  {x.pace}
                </Text>
              </View>
              <View style={st.track}>
                <View style={[st.bar, { backgroundColor: x.barColor, width: x.width }]} />
              </View>
            </Row>
          ))}
        </View>
      )}
    </View>
  )
}

const st = StyleSheet.create({
  table: {
    gap: space[2],
    paddingTop: space[3],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  track: { flex: 1, height: 6, backgroundColor: colors.surface2, borderRadius: radius.pill, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: radius.pill },
  km: { width: 40 },
  pace: { width: 48 },
})
