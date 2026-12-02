import { StyleSheet, View } from 'react-native'
import { externalVolumeKg, formatMinutes, workoutKind } from 'shared/domain/journal'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import ExerciseTable from '@/ui/components/molecules/ExerciseTable'
import StatRow from '@/ui/components/molecules/StatRow'
import { colors, radius, space } from '@/ui/theme'

// The workout is the post: always fully visible, never collapsed. Media comes after, smaller.
// Two types — strength: stats + every exercise; cardio: stats + every split.
// Only real logged fields: no calories / heart rate; volume only from loaded sets.
export default function WorkoutSummary({ post }) {
  const s = post.stats ?? {}
  const exercises = post.exercises ?? []
  const splits = post.splits ?? []
  const cardio = workoutKind(post.sport) === 'cardio'
  const prs = exercises.filter(e => e.pr).length
  const volume = externalVolumeKg(exercises)

  // [label, value]; missing fields are skipped, never shown as 0.
  const stats = (cardio
    ? [
        s.distanceKm && ['Distance', `${s.distanceKm.toFixed(1)} km`],
        s.paceMinKm && ['Pace', `${s.paceMinKm} /km`],
        s.avgKmh && ['Avg speed', `${s.avgKmh} km/h`],
        s.durationMin && ['Time', formatMinutes(s.durationMin)],
        s.elevationM && ['Elev gain', `${s.elevationM} m`],
      ]
    : [
        s.durationMin && ['Time', formatMinutes(s.durationMin)],
        exercises.length > 0 && ['Exercises', exercises.length],
        volume > 0 && ['Volume', `${Math.round(volume).toLocaleString('en')} kg`],
        prs > 0 && ['PRs', prs],
      ]
  )

  const fastest = splits.length ? Math.min(...splits.map(x => x.sec)) : null

  return (
    <View style={{ gap: space[3] }}>
      <StatRow stats={stats} />
      {!cardio && <ExerciseTable exercises={exercises} kg />}

      {cardio && splits.length > 0 && (
        <View style={st.table}>
          <Row gap={2}>
            <Text variant="overline" style={{ width: 40 }}>Km</Text>
            <Text variant="overline" style={{ flex: 1 }}>Pace</Text>
          </Row>
          {splits.map(x => (
            <Row key={x.km} gap={2}>
              <Text variant="small" style={{ width: 40 }}>{x.km}</Text>
              <Text variant="small" style={{ width: 44 }} color={x.sec === fastest ? colors.text : colors.textMuted}>{x.pace}</Text>
              <View style={st.track}>
                {/* ponytail: bar length ∝ speed vs the fastest split. Upgrade: real chart (journal §6.8). */}
                <View style={[st.bar, x.sec === fastest && { backgroundColor: colors.accent }, { width: `${Math.round((fastest / x.sec) * 100)}%` }]} />
              </View>
            </Row>
          ))}
        </View>
      )}
    </View>
  )
}

const st = StyleSheet.create({
  table: { gap: space[2], paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  track: { flex: 1, height: 6, backgroundColor: colors.surface2, borderRadius: radius.pill, overflow: 'hidden' },
  bar: { height: '100%', backgroundColor: colors.textDim, borderRadius: radius.pill },
})
