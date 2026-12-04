import { StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Text from '@/ui/components/base/Text'
import WorkoutCalendar from '@/ui/components/organisms/WorkoutCalendar'
import { useLog } from '@/ui/hooks/useLog'
import { space, makeStyles } from '@/ui/theme'

// Log tab (brief §6.1–6.2), top to bottom: Start/Resume → calendar (week ⇄ month) with the selected day
// (planned + done). Hairline sections, no boxed cards.
// Props: data, selected (ymd), onSelect(ymd), dayPanel (the selected day, rendered under the calendar), onStartWorkout()
export default function LogTab({ data, selected, onSelect, dayPanel, onStartWorkout }) {
  const st = useSt()
  const log = useLog(data)
  return (
    <>
      <View style={[st.logTab__section, st['logTab__section--first']]}>
        <Button size="lg" onPress={onStartWorkout}>
          {log.startLabel}
        </Button>
        {!!log.next && (
          <Text variant="dim" align="center">
            {log.next}
          </Text>
        )}
      </View>

      <View style={[st.logTab__section, st['logTab__section--last']]}>
        <WorkoutCalendar
          entries={data.entries}
          schedule={data.schedule}
          today={log.today}
          selected={selected}
          onSelect={onSelect}
        />
        {!!dayPanel && <View style={st.logTab__day}>{dayPanel}</View>}
      </View>
    </>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    logTab__section: {
      gap: space[3],
      paddingVertical: space[5],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    logTab__day: { paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    'logTab__section--first': { paddingTop: space[4] },
    'logTab__section--last': { borderBottomWidth: 0, paddingBottom: 0 },
  }),
)
