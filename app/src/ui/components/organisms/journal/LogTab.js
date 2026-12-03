import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Chip from '@/ui/components/atoms/Chip'
import Text from '@/ui/components/atoms/Text'
import EmptyState from '@/ui/components/molecules/EmptyState'
import JournalEntry from '@/ui/components/molecules/JournalEntry'
import SectionTitle from '@/ui/components/molecules/SectionTitle'
import WorkoutCalendar from '@/ui/components/organisms/WorkoutCalendar'
import DayPanel from '@/ui/components/organisms/journal/DayPanel'
import { dayInfo, sportsIn } from 'shared/domain/journal'
import { sportOf } from 'shared/domain/catalog'
import { parseYmd } from 'shared/domain/dates'
import { colors, space } from '@/ui/theme'

const RECENT = 5

// Log tab (brief §6.1–6.2), top to bottom: Start/Resume → calendar (week ⇄ month) with the selected day
// (planned + done) → full history with a sport filter. Hairline sections, no boxed cards.
// Props: data, onNewEntry(date?), onStartWorkout()
export default function LogTab({ data, onNewEntry, onStartWorkout }) {
  const { entries, plan, todayKey, active } = data
  const [selected, setSelected] = useState(todayKey)
  const [sport, setSport] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const today = parseYmd(todayKey)
  const day = dayInfo(parseYmd(selected), entries, plan, todayKey)
  const sports = sportsIn(entries)
  const history = sport ? entries.filter(e => e.sport === sport) : entries
  const visible = showAll ? history : history.slice(0, RECENT)

  return (
    <>
      <View style={[st.section, { paddingTop: space[4] }]}>
        <Button size="lg" onPress={onStartWorkout}>{active ? 'Resume workout' : 'Start workout'}</Button>
      </View>

      <View style={st.section}>
        <WorkoutCalendar entries={entries} plan={plan} today={today} selected={selected} onSelect={setSelected} />
        <View style={st.day}><DayPanel day={day} onLog={onNewEntry} /></View>
      </View>

      <View style={[st.section, { borderBottomWidth: 0, paddingBottom: 0, gap: space[2] }]}>
        <SectionTitle meta={`${history.length} logged`} action="+ Log session" onAction={() => onNewEntry()}>Sessions</SectionTitle>
        {sports.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
            <Chip size="sm" active={!sport} onPress={() => setSport(null)}>All</Chip>
            {sports.map(s => <Chip key={s} size="sm" active={sport === s} onPress={() => setSport(s)}>{sportOf(s)?.label ?? s}</Chip>)}
          </ScrollView>
        )}
        {!entries.length ? (
          <EmptyState icon="book-outline" title="No sessions yet" description="Log your first training session to start the journal.">
            <Button onPress={() => onNewEntry()}>Log session</Button>
          </EmptyState>
        ) : visible.map((e, i) => <JournalEntry key={e.id} entry={e} last={i === visible.length - 1} />)}
        {history.length > RECENT && (
          <Pressable onPress={() => setShowAll(!showAll)} accessibilityRole="button" style={st.more}>
            <Text variant="small" color={colors.textMuted} style={{ textDecorationLine: 'underline' }}>
              {showAll ? 'Show less' : `Show all ${history.length} sessions`}
            </Text>
          </Pressable>
        )}
      </View>
    </>
  )
}

const st = StyleSheet.create({
  section: { gap: space[3], paddingVertical: space[5], borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  day: { paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  more: { alignItems: 'center', paddingVertical: space[5], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderStrong },
})
