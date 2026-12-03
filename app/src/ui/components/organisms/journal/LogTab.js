import { ScrollView, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import Text from '@/ui/components/base/Text'
import EmptyState from '@/ui/components/base/EmptyState'
import JournalEntry from '@/ui/components/base/JournalEntry'
import SectionTitle from '@/ui/components/base/SectionTitle'
import WorkoutCalendar from '@/ui/components/organisms/WorkoutCalendar'
import { useLog } from '@/ui/hooks/useLog'
import { useT } from '@/ui/i18n'
import { colors, space } from '@/ui/theme'

// Log tab (brief §6.1–6.2), top to bottom: Start/Resume → calendar (week ⇄ month) with the selected day
// (planned + done) → full history with a sport filter. Hairline sections, no boxed cards.
// Props: data, selected (ymd), onSelect(ymd), dayPanel (the selected day, rendered under the calendar), onNewEntry(date?), onStartWorkout()
export default function LogTab({ data, selected, onSelect, dayPanel, onNewEntry, onStartWorkout }) {
  const log = useLog(data)
  const t = useT()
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
          selected={selected}
          onSelect={onSelect}
        />
        {!!dayPanel && <View style={st.day}>{dayPanel}</View>}
      </View>

      <View style={[st.section, st.last]}>
        <SectionTitle meta={log.count} action={t('log.add')} onAction={() => onNewEntry()}>
          {t('log.sessions')}
        </SectionTitle>
        <ChipRow items={log.ranges} />
        {log.filters.length > 0 && <ChipRow items={log.filters} />}
        {!!log.noMatch && <Text variant="muted">{log.noMatch}</Text>}
        {log.empty && (
          <EmptyState icon="book-outline" title={t('log.emptyTitle')} description={t('log.emptyText')}>
            <Button onPress={() => onNewEntry()}>{t('log.logSession')}</Button>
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

function ChipRow({ items }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
      {items.map(f => (
        <Chip key={f.id} size="sm" active={f.active} onPress={f.onPress}>
          {f.label}
        </Chip>
      ))}
    </ScrollView>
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
