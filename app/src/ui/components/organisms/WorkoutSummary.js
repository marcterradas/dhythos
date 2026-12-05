import { StyleSheet, View } from 'react-native'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import ExerciseTable from '@/ui/components/base/ExerciseTable'
import StatRow from '@/ui/components/base/StatRow'
import { useWorkoutSummary } from '@/ui/hooks/useWorkoutSummary'
import { radius, space, makeStyles, rem } from '@/ui/theme'
import { useT } from '@/ui/i18n'

// The workout is the post: always fully visible, never collapsed. Media comes after, smaller.
export default function WorkoutSummary({ post }) {
  const st = useSt()
  const w = useWorkoutSummary(post)
  const t = useT()
  return (
    <View style={{ gap: space[3] }}>
      <StatRow stats={w.stats} />
      <ExerciseTable exercises={w.exercises} kg />
      {w.splits.length > 0 && (
        <View style={st.workoutSummary__splits}>
          <Row gap={2}>
            <View style={st.workoutSummary__km}>
              <Text variant="overline">{t('table.km')}</Text>
            </View>
            <Text variant="overline" fill>
              {t('stat.pace')}
            </Text>
          </Row>
          {w.splits.map(x => (
            <Row key={x.key} gap={2}>
              <View style={st.workoutSummary__km}>
                <Text variant="small">{x.km}</Text>
              </View>
              <View style={st.workoutSummary__pace}>
                <Text variant="small" tone={x.tone}>
                  {x.pace}
                </Text>
              </View>
              <View style={st.workoutSummary__track}>
                <View style={[st.workoutSummary__bar, { backgroundColor: x.barColor, width: x.width }]} />
              </View>
            </Row>
          ))}
        </View>
      )}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    workoutSummary__splits: {
      gap: space[2],
      paddingTop: space[3],
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    workoutSummary__track: {
      flex: 1,
      height: rem(0.375),
      backgroundColor: colors.surface2,
      borderRadius: radius.pill,
      overflow: 'hidden',
    },
    workoutSummary__bar: { height: '100%', borderRadius: radius.pill },
    workoutSummary__km: { width: rem(2.5) },
    workoutSummary__pace: { width: rem(3) },
  }),
)
