import { StyleSheet, View } from 'react-native'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors, fs, fw, space } from '@/ui/theme'

const copy = { exercise: 'Exercise', sets: 'Sets', reps: 'Reps', kg: 'Kg', pr: 'PR', bodyweight: 'BW' }

export type ExerciseRow = { name: string; sets: number | string; reps: number | string; weightKg?: number | null; pr?: boolean }

type Props = {
  exercises?: ExerciseRow[]
  /** Adds the load column (BW when there is none): logged sessions, not plans. */
  kg?: boolean
}

/** Exercise / Sets / Reps [/ Kg] table, every row visible. Renders nothing when empty. */
export default function ExerciseTable({ exercises, kg = false }: Props) {
  if (!exercises?.length) return null
  return (
    <View style={st.table}>
      <Row gap={2}>
        <Text variant="overline" style={st.name}>{copy.exercise}</Text>
        <Text variant="overline" style={st.num}>{copy.sets}</Text>
        <Text variant="overline" style={st.num}>{copy.reps}</Text>
        {kg && <Text variant="overline" style={st.kg}>{copy.kg}</Text>}
      </Row>
      {exercises.map(ex => (
        <Row key={ex.name} gap={2}>
          <Row gap={2} style={st.name}>
            <Text variant="small" numberOfLines={1} style={{ flexShrink: 1 }}>{ex.name}</Text>
            {ex.pr && <Text variant="dim" weight="bold" color={colors.accentInk} style={st.pr}>{copy.pr}</Text>}
          </Row>
          <Text variant="small" style={st.num}>{ex.sets}</Text>
          <Text variant="small" style={st.num}>{ex.reps}</Text>
          {kg && <Text variant="small" style={st.kg} color={ex.weightKg ? colors.text : colors.textDim}>{ex.weightKg || copy.bodyweight}</Text>}
        </Row>
      ))}
    </View>
  )
}

const st = StyleSheet.create({
  table: { gap: space[2], paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  name: { flex: 1, minWidth: 0 },
  num: { width: 48, textAlign: 'right' },
  kg: { width: 52, textAlign: 'right' },
  pr: { fontSize: fs.xs, fontWeight: fw.bold, letterSpacing: 0.5, backgroundColor: colors.accent, paddingVertical: 1, paddingHorizontal: 5, borderRadius: 4, overflow: 'hidden' },
})
