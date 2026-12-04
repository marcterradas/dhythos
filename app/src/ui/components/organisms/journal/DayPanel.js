import { StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Row from '@/ui/components/base/Row'
import SportIcon from '@/ui/components/base/SportIcon'
import Text from '@/ui/components/base/Text'
import ExerciseTable from '@/ui/components/base/ExerciseTable'
import JournalEntry from '@/ui/components/base/JournalEntry'
import { useDayPanel } from '@/ui/hooks/useDayPanel'
import { useT } from '@/ui/i18n'
import { space, makeStyles } from '@/ui/theme'

// The selected calendar day (brief §6.1–6.2): planned and completed with distinct status, rest as
// an intentional state, and the action that fits the date: past/today can be logged, the future only planned.
// Props: day (domain dayInfo), onLog(ymd), onPlan(ymd), onStart(routineId), onRest(ymd),
// onMove(routineId, ymd) / onSkip(routineId, ymd) for a missed planned routine.
export default function DayPanel({ day, onLog, onPlan, onStart, onRest, onMove, onSkip }) {
  const st = useSt()
  const d = useDayPanel(day)
  const t = useT()
  return (
    <View style={{ gap: space[2] }}>
      <Text variant="overline">{d.title}</Text>

      {d.planned.map(r => (
        <View key={r.id} style={st.dayPanel__plan}>
          <Row gap={3}>
            <SportIcon sport={r.sport} size="sm" />
            <View style={st.dayPanel__info}>
              <Text weight="semibold" numberOfLines={1}>
                {r.title}
              </Text>
              <Text variant="dim">{r.meta}</Text>
            </View>
            {day.isToday && (
              <Button size="sm" onPress={() => onStart(r.id)}>
                {t('common.start')}
              </Button>
            )}
          </Row>
          {r.showTable && <ExerciseTable exercises={r.exercises} />}
        </View>
      ))}

      {d.missed.map(r => (
        <View key={r.id} style={st.dayPanel__plan}>
          <Text variant="dim">{d.missedLabel}</Text>
          <Row gap={3}>
            <SportIcon sport={r.sport} size="sm" />
            <Text weight="semibold" numberOfLines={1} fill>
              {r.title}
            </Text>
          </Row>
          <Row gap={2}>
            <Button size="sm" variant="secondary" onPress={() => onMove(r.id, day.key)}>
              {d.moveLabel}
            </Button>
            <Button size="sm" variant="secondary" onPress={() => onSkip(r.id, day.key)}>
              {d.skipLabel}
            </Button>
          </Row>
        </View>
      ))}

      {d.entries.map(x => (
        <JournalEntry key={x.entry.id} entry={x.entry} last={x.last} />
      ))}

      {!!d.emptyText && (
        <View style={st.dayPanel__empty}>
          <Text variant="muted">{d.emptyText}</Text>
        </View>
      )}

      <Row gap={3} wrap>
        {!!d.logLabel && (
          <Button variant="secondary" size="sm" onPress={() => onLog(day.key)}>
            {d.logLabel}
          </Button>
        )}
        {d.canPlan && (
          <Button variant="secondary" size="sm" onPress={() => onPlan(day.key)}>
            {d.planLabel}
          </Button>
        )}
        {d.canRest && (
          <Button variant="secondary" size="sm" onPress={() => onRest(day.key)}>
            {d.restLabel}
          </Button>
        )}
      </Row>
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    dayPanel__info: { flex: 1, minWidth: 0 },
    dayPanel__empty: { paddingVertical: space[2] },
    dayPanel__plan: {
      gap: space[2],
      paddingVertical: space[3],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
  }),
)
