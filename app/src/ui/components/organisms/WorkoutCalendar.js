import { Pressable, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Chip from '@/ui/components/atoms/Chip'
import IconButton from '@/ui/components/atoms/IconButton'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { useWorkoutCalendar } from '@/ui/hooks/useWorkoutCalendar'
import { colors, radius, space } from '@/ui/theme'

// Journal calendar (brief §6.1), week or month. Monochrome; shape carries the status:
// completed = grey fill + filled dot per session, planned = dashed outline + hollow dot, rest = dash,
// today = cream ring, selected = cream fill.
// Props: entries, schedule ({ plan, routines }), today, selected (ymd), onSelect(ymd)
export default function WorkoutCalendar(props) {
  const cal = useWorkoutCalendar(props)
  return (
    <View style={{ gap: space[3] }}>
      <Row justify="space-between">
        <Row gap={1}>
          {cal.views.map(v => (
            <Chip key={v.id} size="sm" active={v.active} onPress={v.onPress}>
              {v.label}
            </Chip>
          ))}
        </Row>
        {cal.showToday && (
          <Button variant="secondary" size="sm" onPress={cal.goToday}>
            Today
          </Button>
        )}
      </Row>

      <Row justify="space-between">
        <IconButton icon="chevron-back" label={cal.prevLabel} onPress={cal.prev} />
        <View style={st.head}>
          <Text weight="semibold">{cal.title}</Text>
          <Text variant="dim">{cal.summary}</Text>
        </View>
        <IconButton icon="chevron-forward" label={cal.nextLabel} onPress={cal.next} />
      </Row>

      <View style={st.row}>
        {cal.weekdays.map(d => (
          <Text key={d.key} variant="dim" align="center" fill>
            {d.label}
          </Text>
        ))}
      </View>

      <View style={{ gap: space[1] }}>
        {cal.weeks.map(w => (
          <View key={w.key} style={st.row}>
            {w.cells.map(c =>
              c.blank ? (
                <View key={c.key} style={st.cellWrap} />
              ) : (
                <Pressable
                  key={c.key}
                  style={st.cellWrap}
                  onPress={c.onPress}
                  accessibilityRole="button"
                  accessibilityState={{ selected: c.active }}
                  accessibilityLabel={c.a11y}
                >
                  <View
                    style={[
                      st.cell,
                      c.has && st.has,
                      c.planned && st.planned,
                      c.isToday && st.today,
                      c.active && st.active,
                    ]}
                  >
                    <Text variant="small" weight="semibold" tone={c.tone}>
                      {c.day}
                    </Text>
                    <View style={st.marks}>
                      {c.dots.map(d => (
                        <View key={d.key} style={[st.dot, { backgroundColor: d.color }]} />
                      ))}
                      {c.planned && <View style={[st.dot, st.hollow, c.ink && { borderColor: c.ink }]} />}
                      {c.rest && <View style={[st.dash, c.ink && { backgroundColor: c.ink }]} />}
                    </View>
                  </View>
                </Pressable>
              ),
            )}
          </View>
        ))}
      </View>

      <Row gap={4} wrap justify="center">
        <Legend mark={<View style={[st.dot, st.filled]} />}>Completed</Legend>
        <Legend mark={<View style={[st.dot, st.hollow]} />}>Planned</Legend>
        <Legend mark={<View style={st.dash} />}>Rest</Legend>
        <Legend mark={<View style={st.ring} />}>Today</Legend>
      </Row>
    </View>
  )
}

function Legend({ mark, children }) {
  return (
    <Row gap={1}>
      {mark}
      <Text variant="dim">{children}</Text>
    </Row>
  )
}

const st = StyleSheet.create({
  head: { alignItems: 'center', gap: 2 },
  filled: { backgroundColor: colors.accent },
  row: { flexDirection: 'row', gap: space[1] },
  cellWrap: { flex: 1, aspectRatio: 1, maxHeight: 56 },
  cell: {
    flex: 1,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  has: { backgroundColor: colors.surface2 },
  planned: { borderColor: colors.borderStrong, borderStyle: 'dashed' },
  today: { borderColor: colors.accent, borderStyle: 'solid' },
  active: { backgroundColor: colors.accent },
  marks: { flexDirection: 'row', alignItems: 'center', gap: 2, height: 5 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  hollow: { borderWidth: 1, borderColor: colors.textMuted },
  dash: { width: 6, height: 1.5, borderRadius: 1, backgroundColor: colors.textDim },
  ring: { width: 10, height: 10, borderRadius: radius.sm, borderWidth: 1.5, borderColor: colors.accent },
})
