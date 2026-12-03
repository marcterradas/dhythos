import { StyleSheet, View } from 'react-native'
import Badge from '@/ui/components/atoms/Badge'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors, space, type Tone } from '@/ui/theme'
import type { ExerciseTableProps as Props, ExerciseRow } from '@/ui/components/types'

const copy = { exercise: 'Exercise', sets: 'Sets', reps: 'Reps', kg: 'Kg', pr: 'PR', bodyweight: 'BW' }

function useExerciseTable(exercises: ExerciseRow[] = []) {
  return exercises.map(ex => ({
    ...ex,
    load: ex.weightKg || copy.bodyweight,
    loadTone: (ex.weightKg ? 'default' : 'dim') as Tone,
  }))
}

export default function ExerciseTable({ exercises, kg = false }: Props) {
  const rows = useExerciseTable(exercises)
  if (!rows.length) return null
  return (
    <View style={st.table}>
      <Row gap={2}>
        <View style={st.name}>
          <Text variant="overline">{copy.exercise}</Text>
        </View>
        <View style={st.num}>
          <Text variant="overline" align="right">
            {copy.sets}
          </Text>
        </View>
        <View style={st.num}>
          <Text variant="overline" align="right">
            {copy.reps}
          </Text>
        </View>
        {kg && (
          <View style={st.kg}>
            <Text variant="overline" align="right">
              {copy.kg}
            </Text>
          </View>
        )}
      </Row>
      {rows.map(ex => (
        <Row key={ex.name} gap={2}>
          <View style={st.name}>
            <Row gap={2}>
              <Text variant="small" numberOfLines={1}>
                {ex.name}
              </Text>
              {ex.pr && (
                <Badge tone="accent" variant="solid">
                  {copy.pr}
                </Badge>
              )}
            </Row>
          </View>
          <View style={st.num}>
            <Text variant="small" align="right">
              {ex.sets}
            </Text>
          </View>
          <View style={st.num}>
            <Text variant="small" align="right">
              {ex.reps}
            </Text>
          </View>
          {kg && (
            <View style={st.kg}>
              <Text variant="small" align="right" tone={ex.loadTone}>
                {ex.load}
              </Text>
            </View>
          )}
        </Row>
      ))}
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
  name: { flex: 1, minWidth: 0 },
  num: { width: 48 },
  kg: { width: 52 },
})
