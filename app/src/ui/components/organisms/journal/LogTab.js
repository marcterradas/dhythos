import { StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Text from '@/ui/components/base/Text'
import WorkoutCalendar from '@/ui/components/organisms/WorkoutCalendar'
import { useWide } from '@/ui/hooks/useWide'
import { useLog } from '@/ui/hooks/useLog'
import { space, makeStyles } from '@/ui/theme'

// Log tab (brief §6.1–6.2, §6.10), top to bottom: what's next + Start/Resume → calendar (week ⇄ month) with the selected day
// (planned + done) → progress of that day's exercises. Hairline sections, no boxed cards.
// Wide: actions beside the title. Two columns (calendar | progress) from bp.split.
// Props: data, selected (ymd), onSelect(ymd), dayPanel (the selected day, rendered under the calendar),
// progress (rendered last), onStartWorkout() (start sheet), onStartRoutine(id), onLibrary() (routines & weekly plan)
export default function LogTab({
  data,
  selected,
  onSelect,
  dayPanel,
  progress,
  onStartWorkout,
  onStartRoutine,
  onLibrary,
}) {
  const st = useSt()
  const wide = useWide()
  const split = useWide('split')
  const log = useLog(data, { onStartWorkout, onStartRoutine })
  return (
    <>
      <View style={[st.logTab__section, st['logTab__section--first'], wide && st['logTab__section--wide']]}>
        {!!log.next && (
          <View style={[st.logTab__next, wide && st['logTab__next--wide']]}>
            <Text variant="muted">{log.next.overline}</Text>
            <Text variant="h1" accessibilityRole="header">
              {log.next.title}
            </Text>
            {!!log.next.meta && <Text variant="muted">{log.next.meta}</Text>}
          </View>
        )}
        <Button size="lg" onPress={log.onStart}>
          {log.startLabel}
        </Button>
        <Button variant="secondary" size={wide ? 'lg' : 'md'} icon="bookmark-outline" onPress={onLibrary}>
          {log.libraryLabel}
        </Button>
      </View>

      <View style={split && st['logTab__columns--split']}>
        <View style={[st.logTab__section, split && st['logTab__section--main']]}>
          <WorkoutCalendar
            entries={data.entries}
            schedule={data.schedule}
            today={log.today}
            selected={selected}
            onSelect={onSelect}
          />
          {!!dayPanel && <View style={st.logTab__day}>{dayPanel}</View>}
        </View>
        <View style={split && st['logTab__section--side']}>{progress}</View>
      </View>
    </>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    logTab__section: {
      gap: space[3],
      paddingVertical: space[5],
    },
    'logTab__section--wide': { flexDirection: 'row', alignItems: 'center' },
    'logTab__section--main': { flex: 3, minWidth: 0 },
    'logTab__section--side': { flex: 2, minWidth: 0 },
    'logTab__columns--split': { flexDirection: 'row', alignItems: 'flex-start', gap: space[10] },
    logTab__next: { gap: space[1], paddingBottom: space[1] },
    'logTab__next--wide': { flex: 1, minWidth: 0, paddingBottom: 0 },
    logTab__day: { paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    'logTab__section--first': {
      paddingTop: space[4],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
  }),
)
