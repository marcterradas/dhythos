import { StyleSheet, View } from 'react-native'
import Text from '@/ui/components/atoms/Text'
import BarRow from '@/ui/components/molecules/BarRow'
import SectionTitle from '@/ui/components/molecules/SectionTitle'
import { colors, space } from '@/ui/theme'

// The three session charts of a completed workout (brief §6.8). Display-ready data from useWorkoutDetail.
// Props: charts { volume, compare, best }
export default function WorkoutCharts({ charts: { volume, compare, best } }) {
  return (
    <>
      <View style={st.section}>
        <SectionTitle meta="kg × reps">Volume by exercise</SectionTitle>
        {volume.bars.map(b => (
          <BarRow key={b.label} {...b} />
        ))}
        {volume.reps.map(r => (
          <BarRow key={r.label} label={r.label} value={r.value} />
        ))}
        {!volume.bars.length && <Text variant="muted">No loaded sets in this session.</Text>}
        {!!volume.other && <Text variant="dim">Not in volume: {volume.other}</Text>}
        <Text variant="dim">External load × reps of completed sets. Bodyweight moves are counted in reps.</Text>
      </View>

      <View style={st.section}>
        <SectionTitle meta="Volume">Vs previous session</SectionTitle>
        {compare.rows.map(r => (
          <BarRow key={r.label} {...r} />
        ))}
        {!compare.rows.length && <Text variant="muted">Nothing to compare yet.</Text>}
        <Text variant="dim">{compare.caption}</Text>
      </View>

      <View style={[st.section, st.last]}>
        <SectionTitle meta="Estimated">Of your best</SectionTitle>
        {best.map(b => (
          <BarRow key={b.label} label={b.label} value={b.value} pct={b.pct} tag={b.tag} caption={b.detail} />
        ))}
        {!best.length && <Text variant="muted">No comparable sets.</Text>}
        <Text variant="dim">
          Best estimated 1RM (Epley, 1–10 reps) on external load, or longest hold. Not a competition mark.
        </Text>
      </View>
    </>
  )
}

const st = StyleSheet.create({
  section: {
    gap: space[2],
    paddingVertical: space[5],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  last: { borderBottomWidth: 0 },
})
