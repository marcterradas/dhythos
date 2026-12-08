import { Pressable, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import IconButton from '@/ui/components/base/IconButton'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { useWorkoutCalendar } from '@/ui/hooks/useWorkoutCalendar'
import { useT } from '@/ui/i18n'
import { radius, space, makeStyles, rem } from '@/ui/theme'

// Journal calendar (brief §6.1), week or month. Monochrome; shape carries the status:
// completed = grey fill + filled dot per session, planned = dashed outline + hollow dot, rest = dash,
// today = cream ring, selected = cream fill.
// Props: entries, schedule ({ plan, routines }; null = history only: no planned/rest), today, selected (ymd), onSelect(ymd)
export default function WorkoutCalendar(props) {
  const st = useSt()
  const cal = useWorkoutCalendar(props)
  const t = useT()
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
            {t('common.today')}
          </Button>
        )}
      </Row>

      <Row justify="space-between">
        <IconButton icon="chevron-back" label={cal.prevLabel} onPress={cal.prev} />
        <View style={st.workoutCalendar__title}>
          <Text weight="semibold">{cal.title}</Text>
          <Text variant="dim">{cal.summary}</Text>
        </View>
        <IconButton icon="chevron-forward" label={cal.nextLabel} onPress={cal.next} />
      </Row>

      <View style={st.workoutCalendar__weekdays}>
        {cal.weekdays.map(d => (
          <Text key={d.key} variant="dim" align="center" fill>
            {d.label}
          </Text>
        ))}
      </View>

      <View style={{ gap: space[1] }}>
        {cal.weeks.map(w => (
          <View key={w.key} style={st.workoutCalendar__week}>
            {w.cells.map(c =>
              c.blank ? (
                <View key={c.key} style={st.workoutCalendar__day} />
              ) : (
                <Pressable
                  key={c.key}
                  style={st.workoutCalendar__day}
                  onPress={c.onPress}
                  accessibilityRole="button"
                  accessibilityState={{ selected: c.active }}
                  accessibilityLabel={c.a11y}
                >
                  <View
                    style={[
                      st.workoutCalendar__cell,
                      c.has && st['workoutCalendar__cell--done'],
                      c.planned && st['workoutCalendar__cell--planned'],
                      c.isToday && st['workoutCalendar__cell--today'],
                      c.active && st['workoutCalendar__cell--selected'],
                    ]}
                  >
                    <Text variant="small" weight="semibold" tone={c.tone}>
                      {c.day}
                    </Text>
                    <View style={st.workoutCalendar__marks}>
                      {c.dots.map(d => (
                        <View key={d.key} style={[st.workoutCalendar__dot, { backgroundColor: d.color }]} />
                      ))}
                      {c.planned && (
                        <View
                          style={[
                            st.workoutCalendar__dot,
                            st['workoutCalendar__dot--planned'],
                            c.ink && { borderColor: c.ink },
                          ]}
                        />
                      )}
                      {c.rest && <View style={[st.workoutCalendar__restMark, c.ink && { backgroundColor: c.ink }]} />}
                    </View>
                  </View>
                </Pressable>
              ),
            )}
          </View>
        ))}
      </View>

      <Row gap={4} wrap justify="center">
        <Legend mark={<View style={[st.workoutCalendar__dot, st['workoutCalendar__dot--done']]} />}>
          {t('cal.completed')}
        </Legend>
        {!!props.schedule && (
          <>
            <Legend mark={<View style={[st.workoutCalendar__dot, st['workoutCalendar__dot--planned']]} />}>
              {t('cal.planned')}
            </Legend>
            <Legend mark={<View style={st.workoutCalendar__restMark} />}>{t('common.rest')}</Legend>
          </>
        )}
        <Legend mark={<View style={st.workoutCalendar__todayMark} />}>{t('common.today')}</Legend>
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

const useSt = makeStyles(colors =>
  StyleSheet.create({
    workoutCalendar__title: { alignItems: 'center', gap: rem(0.125) },
    'workoutCalendar__dot--done': { backgroundColor: colors.accent },
    workoutCalendar__week: { flexDirection: 'row', gap: space[1] },
    workoutCalendar__weekdays: { flexDirection: 'row', gap: space[1] },
    workoutCalendar__day: { flex: 1, aspectRatio: 1, maxHeight: rem(3.5) },
    workoutCalendar__cell: {
      flex: 1,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      gap: rem(0.1875),
      borderWidth: 1.5,
      borderColor: 'transparent',
    },
    'workoutCalendar__cell--done': { backgroundColor: colors.surface2 },
    'workoutCalendar__cell--planned': { borderColor: colors.borderStrong, borderStyle: 'dashed' },
    'workoutCalendar__cell--today': { borderColor: colors.accent, borderStyle: 'solid' },
    'workoutCalendar__cell--selected': { backgroundColor: colors.accent },
    workoutCalendar__marks: { flexDirection: 'row', alignItems: 'center', gap: rem(0.125), height: rem(0.3125) },
    workoutCalendar__dot: { width: rem(0.3125), height: rem(0.3125), borderRadius: rem(0.1875) },
    'workoutCalendar__dot--planned': { borderWidth: 1, borderColor: colors.textMuted },
    workoutCalendar__restMark: {
      width: rem(0.375),
      height: rem(0.09375),
      borderRadius: rem(0.0625),
      backgroundColor: colors.textDim,
    },
    workoutCalendar__todayMark: {
      width: rem(0.625),
      height: rem(0.625),
      borderRadius: radius.sm,
      borderWidth: 1.5,
      borderColor: colors.accent,
    },
  }),
)
