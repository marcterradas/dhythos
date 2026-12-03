import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Chip from '@/ui/components/atoms/Chip'
import IconButton from '@/ui/components/atoms/IconButton'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { calendar, formatMinutes, shiftAnchor } from 'shared/domain/journal'
import { addDays, mondayOf, parseYmd, ymd } from 'shared/domain/dates'
import { colors, radius, space } from '@/ui/theme'

const fmt = (d, o) => new Intl.DateTimeFormat('en-US', o).format(d)
const rangeLabel = (anchor, view) => {
  if (view === 'month') return fmt(anchor, { month: 'long', year: 'numeric' })
  const mon = mondayOf(anchor)
  return `${fmt(mon, { month: 'short', day: 'numeric' })} – ${fmt(addDays(mon, 6), { month: 'short', day: 'numeric' })}`
}

// Journal calendar (brief §6.1), week or month. Monochrome; shape carries the status:
// completed = grey fill + filled dot per session, planned = dashed outline + hollow dot, rest = dash,
// today = cream ring, selected = cream fill. Grid math: domain/journal calendar().
// Props: entries, plan (weekly plan), today, selected (ymd), onSelect(ymd)
export default function WorkoutCalendar({ entries, plan, today, selected, onSelect }) {
  const [view, setView] = useState('week')
  const [anchor, setAnchor] = useState(today)
  const { weekdays, weeks, summary } = calendar(entries, plan, anchor, today, view)
  const todayKey = ymd(today)
  const atToday = selected === todayKey && weeks.some(w => w.some(c => c.isToday))
  const goToday = () => { setAnchor(today); onSelect(todayKey) }

  return (
    <View style={{ gap: space[3] }}>
      <Row justify="space-between">
        <Row gap={1}>
          <Chip size="sm" active={view === 'week'} onPress={() => setView('week')}>Week</Chip>
          <Chip size="sm" active={view === 'month'} onPress={() => setView('month')}>Month</Chip>
        </Row>
        {!atToday && (
          <Pressable onPress={goToday} accessibilityRole="button" hitSlop={8}>
            <Text variant="small" color={colors.textMuted} style={{ textDecorationLine: 'underline' }}>Today</Text>
          </Pressable>
        )}
      </Row>

      <Row justify="space-between">
        <IconButton icon="chevron-back" label={`Previous ${view}`} onPress={() => setAnchor(shiftAnchor(anchor, view, -1))} />
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text weight="semibold">{rangeLabel(anchor, view)}</Text>
          <Text variant="dim">
            {summary.sessions} session{summary.sessions === 1 ? '' : 's'} · {formatMinutes(summary.minutes)}{summary.km > 0 && ` · ${summary.km.toFixed(1)} km`}
          </Text>
        </View>
        <IconButton icon="chevron-forward" label={`Next ${view}`} onPress={() => setAnchor(shiftAnchor(anchor, view, 1))} />
      </Row>

      <View style={st.row}>
        {weekdays.map(d => <Text key={d} variant="dim" align="center" style={{ flex: 1 }}>{d.slice(0, 1)}</Text>)}
      </View>

      <View style={{ gap: space[1] }}>
        {weeks.map((row, ri) => (
          <View key={ri} style={st.row}>
            {row.map(c => {
              if (c.blank) return <View key={c.key} style={st.cellWrap} />
              const active = selected === c.key
              const has = c.entries.length > 0
              const status = [has && `${c.entries.length} completed`, c.planned && `planned: ${c.planned.title}`, c.rest && 'rest day'].filter(Boolean).join(', ')
              return (
                <Pressable key={c.key} style={st.cellWrap} onPress={() => onSelect(c.key)}
                  accessibilityRole="button" accessibilityState={{ selected: active }}
                  accessibilityLabel={`${fmt(parseYmd(c.key), { weekday: 'long', month: 'long', day: 'numeric' })}${c.isToday ? ', today' : ''}${status ? `, ${status}` : ''}`}>
                  <View style={[st.cell, has && st.has, c.planned && st.planned, c.isToday && st.today, active && st.active]}>
                    <Text variant="small" weight="semibold" color={active ? colors.accentInk : has || c.isToday || c.planned ? colors.text : colors.textDim}>{c.day}</Text>
                    <Marks day={c} ink={active ? colors.accentInk : null} />
                  </View>
                </Pressable>
              )
            })}
          </View>
        ))}
      </View>

      <Row gap={4} wrap justify="center">
        <Legend mark={<View style={[st.dot, { backgroundColor: colors.accent }]} />}>Completed</Legend>
        <Legend mark={<View style={[st.dot, st.hollow]} />}>Planned</Legend>
        <Legend mark={<View style={st.dash} />}>Rest</Legend>
        <Legend mark={<View style={st.ring} />}>Today</Legend>
      </Row>
    </View>
  )
}

function Marks({ day, ink }) {
  return (
    <View style={st.marks}>
      {day.entries.slice(0, 3).map((e, i) => <View key={e.id || i} style={[st.dot, { backgroundColor: ink ?? colors.accent }]} />)}
      {!!day.planned && <View style={[st.dot, st.hollow, ink && { borderColor: ink }]} />}
      {day.rest && <View style={[st.dash, ink && { backgroundColor: ink }]} />}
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
  row: { flexDirection: 'row', gap: space[1] },
  cellWrap: { flex: 1, aspectRatio: 1, maxHeight: 56 },
  cell: { flex: 1, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: 3, borderWidth: 1.5, borderColor: 'transparent' },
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
