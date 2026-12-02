import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import IconButton from '@/ui/components/atoms/IconButton'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import JournalEntry from '@/ui/components/molecules/JournalEntry'
import { formatMinutes, monthGrid } from 'shared/domain/journal'
import { colors, radius, space } from '@/ui/theme'

// Month grid of journal entries (grid math: domain/journal monthGrid()). Monochrome like the rest of the app:
// trained day = grey fill + cream dot(s), today = cream ring, selected = cream fill. Tap a day → its sessions below.
// Props: entries, initialDate, weekStartsOn (1 = Monday).
export default function WorkoutCalendar({ entries, initialDate = new Date(), weekStartsOn = 1 }) {
  const [cursor, setCursor] = useState(() => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1))
  const [selected, setSelected] = useState(null)
  const { weekdays, weeks: rows, summary } = monthGrid(entries, cursor, new Date(), weekStartsOn)
  const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(cursor)

  function shift(delta) {
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1))
    setSelected(null)
  }

  return (
    <View style={{ gap: space[3] }}>
      <Row justify="space-between">
        <IconButton icon="chevron-back" label="Previous month" onPress={() => shift(-1)} />
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text weight="semibold">{monthLabel}</Text>
          <Text variant="dim">
            {summary.sessions} session{summary.sessions === 1 ? '' : 's'} · {formatMinutes(summary.minutes)}{summary.km > 0 && ` · ${summary.km.toFixed(1)} km`}
          </Text>
        </View>
        <IconButton icon="chevron-forward" label="Next month" onPress={() => shift(1)} />
      </Row>

      <View style={st.row}>
        {weekdays.map(d => <Text key={d} variant="dim" align="center" style={{ flex: 1 }}>{d.slice(0, 1)}</Text>)}
      </View>

      <View style={{ gap: space[1] }}>
        {rows.map((row, ri) => (
          <View key={ri} style={st.row}>
            {row.map(c => {
              if (c.blank) return <View key={c.key} style={st.cellWrap} />
              const active = selected?.key === c.key
              const has = c.entries.length > 0
              return (
                <Pressable key={c.key} style={st.cellWrap} onPress={() => setSelected(active ? null : c)} disabled={!has}
                  accessibilityLabel={`${c.day}${has ? `, ${c.entries.length} sessions` : ''}`}>
                  <View style={[st.cell, has && st.has, c.isToday && st.today, active && st.active, c.isFuture && { opacity: 0.4 }]}>
                    <Text variant="small" weight="semibold" color={active ? colors.accentInk : has || c.isToday ? colors.text : colors.textDim}>{c.day}</Text>
                    <View style={st.marks}>
                      {c.entries.slice(0, 3).map((e, i) => (
                        <View key={e.id || i} style={[st.dot, { backgroundColor: active ? colors.accentInk : colors.accent }]} />
                      ))}
                    </View>
                  </View>
                </Pressable>
              )
            })}
          </View>
        ))}
      </View>

      {selected?.entries.map((e, i) => <JournalEntry key={e.id} entry={e} last={i === selected.entries.length - 1} />)}
    </View>
  )
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[1] },
  cellWrap: { flex: 1, aspectRatio: 1, maxHeight: 64 },
  cell: { flex: 1, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: 3 },
  has: { backgroundColor: colors.surface2 },
  today: { borderWidth: 1.5, borderColor: colors.accent },
  active: { backgroundColor: colors.accent },
  marks: { flexDirection: 'row', gap: 2, height: 4 },
  dot: { width: 4, height: 4, borderRadius: 2 },
})
