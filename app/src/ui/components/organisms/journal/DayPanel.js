import { StyleSheet, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Row from '@/ui/components/atoms/Row'
import SportIcon from '@/ui/components/atoms/SportIcon'
import Text from '@/ui/components/atoms/Text'
import ExerciseTable from '@/ui/components/molecules/ExerciseTable'
import JournalEntry from '@/ui/components/molecules/JournalEntry'
import { formatMinutes } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { colors, space } from '@/ui/theme'

const fmt = key => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).format(parseYmd(key))

// The selected calendar day (brief §6.1–6.2): planned and completed with distinct status, rest as
// an intentional state, and the action that fits the date: past/today can be logged, the future only planned.
// Props: day (domain dayInfo), onLog(ymd)
export default function DayPanel({ day, onLog }) {
  const { planned, entries, rest, isToday, isFuture } = day
  const empty = !planned && !entries.length
  return (
    <View style={{ gap: space[2] }}>
      <Text variant="overline">{isToday ? 'Today' : fmt(day.key)}</Text>

      {!!planned && (
        <View style={st.planned}>
          <Row gap={3}>
            <SportIcon sport={planned.sport} size="sm" />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text weight="semibold" numberOfLines={1}>{planned.title}</Text>
              <Text variant="dim">Planned · {planned.exercises.length} exercises · {formatMinutes(planned.durationMin)}</Text>
            </View>
          </Row>
          {isToday && <ExerciseTable exercises={planned.exercises} />}
        </View>
      )}

      {entries.map((e, i) => <JournalEntry key={e.id} entry={e} last={i === entries.length - 1} />)}

      {empty && (
        <Text variant="muted" style={{ paddingVertical: space[2] }}>
          {rest ? 'Rest day. Recovery is part of training.' : isFuture ? 'Nothing planned.' : 'No workout recorded.'}
        </Text>
      )}

      <Row gap={4}>
        {!isFuture && (
          <Button variant="secondary" size="sm" onPress={() => onLog(day.key)}>{isToday ? '+ Log a finished session' : '+ Log a session for this day'}</Button>
        )}
        {(isFuture || isToday) && (
          <Button variant="secondary" size="sm" href="/templates">Edit weekly plan</Button>
        )}
      </Row>
    </View>
  )
}

const st = StyleSheet.create({
  planned: { gap: space[2], paddingVertical: space[3], borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
})
