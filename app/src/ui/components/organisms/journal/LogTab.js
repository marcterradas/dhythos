import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Text from '@/ui/components/atoms/Text'
import EmptyState from '@/ui/components/molecules/EmptyState'
import ExerciseTable from '@/ui/components/molecules/ExerciseTable'
import JournalEntry from '@/ui/components/molecules/JournalEntry'
import SectionTitle from '@/ui/components/molecules/SectionTitle'
import StatRow from '@/ui/components/molecules/StatRow'
import WorkoutCalendar from '@/ui/components/organisms/WorkoutCalendar'
import { formatMinutes } from 'shared/domain/journal'
import { colors, space } from '@/ui/theme'

const RECENT = 5

// Log tab, top to bottom: today's planned session (full, ready to start) → this week / month → sessions.
// Sections are separated by hairlines like the Home timeline; no boxed cards. Props: data, onNewEntry(date?), onStartWorkout()
export default function LogTab({ data, onNewEntry, onStartWorkout }) {
  const { todayWorkout: w, week, weekStats, entries } = data
  const [showMonth, setShowMonth] = useState(false)
  const [selected, setSelected] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? entries : entries.slice(0, RECENT)

  const pickDay = d => d.entry ? setSelected(selected?.id === d.entry.id ? null : d.entry) : onNewEntry(d.key)

  return (
    <>
      <View style={st.section}>
        <SectionTitle meta={w ? 'Planned' : 'Rest day'}>Today</SectionTitle>
        {w ? (
          <>
            <Text variant="h2">{w.title}</Text>
            <StatRow stats={[['Time', formatMinutes(w.durationMin)], ['Exercises', w.exercises.length]]} />
            <ExerciseTable exercises={w.exercises} />
          </>
        ) : <Text variant="muted">Nothing planned. Recovery is part of training.</Text>}
        <Button variant={w || data.active ? 'primary' : 'secondary'} onPress={onStartWorkout} style={{ alignSelf: 'stretch' }}>
          {data.active ? 'Workout in progress' : 'Start workout'}
        </Button>
      </View>

      <View style={st.section}>
        <SectionTitle
          meta={showMonth ? null : `${weekStats.sessions} session${weekStats.sessions === 1 ? '' : 's'} · ${formatMinutes(weekStats.minutes)}`}
          action={showMonth ? 'Week' : 'Month'}
          onAction={() => { setShowMonth(!showMonth); setSelected(null) }}
        >
          {showMonth ? 'This month' : 'This week'}
        </SectionTitle>

        {showMonth ? <WorkoutCalendar entries={entries} /> : (
          <View style={st.week}>
            {week.map(d => {
              const active = !!selected && selected.id === d.entry?.id
              return (
                <Pressable key={d.key} style={st.day} onPress={() => pickDay(d)}
                  accessibilityLabel={d.entry ? `${d.label}: ${d.entry.title}` : `${d.label}: log a session`}>
                  <Text variant="dim">{d.label.slice(0, 1)}</Text>
                  <View style={[st.circle, d.entry && st.done, d.isToday && st.today, active && st.active, d.isFuture && { opacity: 0.4 }]}>
                    <Text variant="small" weight="semibold" color={active ? colors.accentInk : d.entry || d.isToday ? colors.text : colors.textDim}>{d.day}</Text>
                  </View>
                  {/* done marker in cream: shape, not colour, carries the status */}
                  <View style={[st.mark, d.entry && { backgroundColor: colors.accent }]} />
                </Pressable>
              )
            })}
          </View>
        )}
        {!showMonth && selected && <JournalEntry entry={selected} last />}
      </View>

      <View style={[st.section, { borderBottomWidth: 0, paddingBottom: 0, gap: 0 }]}>
        <SectionTitle meta={`${entries.length} logged`} action="+ Log session" onAction={() => onNewEntry()}>Sessions</SectionTitle>
        {!entries.length ? (
          <EmptyState icon="book-outline" title="No sessions yet" description="Log your first training session to start the journal.">
            <Button onPress={() => onNewEntry()}>Log session</Button>
          </EmptyState>
        ) : visible.map((e, i) => <JournalEntry key={e.id} entry={e} last={i === visible.length - 1} />)}
        {entries.length > RECENT && (
          <Pressable onPress={() => setShowAll(!showAll)} accessibilityRole="button" style={st.more}>
            <Text variant="small" color={colors.textMuted} style={{ textDecorationLine: 'underline' }}>
              {showAll ? 'Show less' : `Show all ${entries.length} sessions`}
            </Text>
          </Pressable>
        )}
      </View>
    </>
  )
}

const st = StyleSheet.create({
  section: { gap: space[3], paddingVertical: space[5], borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { flex: 1, alignItems: 'center', gap: space[2], minHeight: 44 },
  circle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  done: { backgroundColor: colors.surface2 },
  today: { borderWidth: 1.5, borderColor: colors.accent },
  active: { backgroundColor: colors.accent },
  mark: { width: 4, height: 4, borderRadius: 2 },
  more: { alignItems: 'center', paddingVertical: space[5], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderStrong },
})
