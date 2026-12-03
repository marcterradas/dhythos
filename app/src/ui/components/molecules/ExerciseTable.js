import { StyleSheet, View } from 'react-native'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors, fs, fw, space } from '@/ui/theme'

// Exercise / Sets / Reps [/ Kg] table, every row visible. exercises: [{ name, sets, reps, weightKg?, pr? }].
// `kg` adds the load column (BW when there is none): use it for logged sessions, not plans.
export default function ExerciseTable({ exercises, kg = false }) {
  if (!exercises?.length) return null
  return (
    <View style={st.table}>
      <Row gap={2}>
        <Text variant="overline" style={st.name}>Exercise</Text>
        <Text variant="overline" style={st.num}>Sets</Text>
        <Text variant="overline" style={st.num}>Reps</Text>
        {kg && <Text variant="overline" style={st.kg}>Kg</Text>}
      </Row>
      {exercises.map(ex => (
        <Row key={ex.name} gap={2}>
          <Row gap={2} style={st.name}>
            <Text variant="small" numberOfLines={1} style={{ flexShrink: 1 }}>{ex.name}</Text>
            {ex.pr && <Text variant="dim" weight="bold" color={colors.accentInk} style={st.pr}>PR</Text>}
          </Row>
          <Text variant="small" style={st.num}>{ex.sets}</Text>
          <Text variant="small" style={st.num}>{ex.reps}</Text>
          {kg && <Text variant="small" style={st.kg} color={ex.weightKg ? colors.text : colors.textDim}>{ex.weightKg || 'BW'}</Text>}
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
