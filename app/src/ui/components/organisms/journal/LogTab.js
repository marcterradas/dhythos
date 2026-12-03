import { ScrollView, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Chip from '@/ui/components/atoms/Chip'
import Text from '@/ui/components/atoms/Text'
import EmptyState from '@/ui/components/molecules/EmptyState'
import JournalEntry from '@/ui/components/molecules/JournalEntry'
import SectionTitle from '@/ui/components/molecules/SectionTitle'
import WorkoutCalendar from '@/ui/components/organisms/WorkoutCalendar'
import DayPanel from '@/ui/components/organisms/journal/DayPanel'
import { useLog } from '@/ui/hooks/useLog'
import { colors, space } from '@/ui/theme'

// Log tab (brief §6.1–6.2), top to bottom: Start/Resume → calendar (week ⇄ month) with the selected day
// (planned + done) → full history with a sport filter. Hairline sections, no boxed cards.
// Props: data, onNewEntry(date?), onStartWorkout(), onPlan(ymd), onStartRoutine(id)
export default function LogTab({ data, onNewEntry, onStartWorkout, onPlan, onStartRoutine }) {
  const log = useLog(data)
  return (
    <>
      <View style={[st.section, st.first]}>
        <Button size="lg" onPress={onStartWorkout}>
          {log.startLabel}
        </Button>
        {!!log.next && (
          <Text variant="dim" align="center">
            {log.next}
          </Text>
        )}
      </View>

      <View style={st.section}>
        <WorkoutCalendar
          entries={data.entries}
          schedule={data.schedule}
          today={log.today}
          selected={log.selected}
          onSelect={log.setSelected}
        />
        <View style={st.day}>
          <DayPanel day={log.day} onLog={onNewEntry} onPlan={onPlan} onStart={onStartRoutine} />
        </View>
      </View>

      <View style={[st.section, st.last]}>
        <SectionTitle meta={log.count} action="+ Log session" onAction={() => onNewEntry()}>
          Sessions
        </SectionTitle>
        {log.filters.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
            {log.filters.map(f => (
              <Chip key={f.id} size="sm" active={f.active} onPress={f.onPress}>
                {f.label}
              </Chip>
            ))}
          </ScrollView>
        )}
        {log.empty && (
          <EmptyState
            icon="book-outline"
            title="No sessions yet"
            description="Log your first training session to start the journal."
          >
            <Button onPress={() => onNewEntry()}>Log session</Button>
          </EmptyState>
        )}
        {log.sessions.map(x => (
          <JournalEntry key={x.entry.id} entry={x.entry} last={x.last} />
        ))}
        {!!log.moreLabel && (
          <View style={st.more}>
            <Button variant="secondary" size="sm" onPress={log.toggleAll}>
              {log.moreLabel}
            </Button>
          </View>
        )}
      </View>
    </>
  )
}

const st = StyleSheet.create({
  section: {
    gap: space[3],
    paddingVertical: space[5],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  day: { paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  first: { paddingTop: space[4] },
  last: { borderBottomWidth: 0, paddingBottom: 0, gap: space[2] },
  more: { alignSelf: 'center', marginTop: space[4] },
})
