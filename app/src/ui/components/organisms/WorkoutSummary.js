import { StyleSheet, View } from 'react-native'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import ExerciseTable from '@/ui/components/base/ExerciseTable'
import StatRow from '@/ui/components/base/StatRow'
import { useWorkoutSummary } from '@/ui/hooks/useWorkoutSummary'
import { radius, space, makeStyles } from '@/ui/theme'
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
        <View style={st.table}>
          <Row gap={2}>
            <View style={st.km}>
              <Text variant="overline">{t('table.km')}</Text>
            </View>
            <Text variant="overline" fill>
              {t('stat.pace')}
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

const useSt = makeStyles(colors =>
  StyleSheet.create({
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
  }),
)
