import { StyleSheet, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Row from '@/ui/components/atoms/Row'
import SportIcon from '@/ui/components/atoms/SportIcon'
import Text from '@/ui/components/atoms/Text'
import ExerciseTable from '@/ui/components/molecules/ExerciseTable'
import JournalEntry from '@/ui/components/molecules/JournalEntry'
import { useDayPanel } from '@/ui/hooks/useDayPanel'
import { colors, space } from '@/ui/theme'

// The selected calendar day (brief §6.1–6.2): planned and completed with distinct status, rest as
// an intentional state, and the action that fits the date: past/today can be logged, the future only planned.
// Props: day (domain dayInfo), onLog(ymd)
export default function DayPanel({ day, onLog }) {
  const d = useDayPanel(day)
  return (
    <View style={{ gap: space[2] }}>
      <Text variant="overline">{d.title}</Text>

      {!!d.planned && (
        <View style={st.planned}>
          <Row gap={3}>
            <SportIcon sport={d.planned.sport} size="sm" />
            <View style={st.grow}>
              <Text weight="semibold" numberOfLines={1}>{d.planned.title}</Text>
              <Text variant="dim">{d.planned.meta}</Text>
            </View>
          </Row>
          {d.planned.showTable && <ExerciseTable exercises={d.planned.exercises} />}
        </View>
      )}

      {d.entries.map(x => <JournalEntry key={x.entry.id} entry={x.entry} last={x.last} />)}

      {!!d.emptyText && <Text variant="muted" style={st.empty}>{d.emptyText}</Text>}

      <Row gap={3}>
        {!!d.logLabel && <Button variant="secondary" size="sm" onPress={() => onLog(day.key)}>{d.logLabel}</Button>}
        {d.canEditPlan && <Button variant="secondary" size="sm" href="/templates">Edit weekly plan</Button>}
      </Row>
    </View>
  )
}

const st = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  empty: { paddingVertical: space[2] },
  planned: { gap: space[2], paddingVertical: space[3], borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
})
