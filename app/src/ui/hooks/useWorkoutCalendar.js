import { useState } from 'react'
import { calendar, formatMinutes, shiftAnchor } from 'shared/domain/journal'
import { addDays, mondayOf, parseYmd, ymd } from 'shared/domain/dates'
import { colors } from '@/ui/theme'

const fmt = (d, o) => new Intl.DateTimeFormat(undefined, o).format(d)
const rangeLabel = (anchor, view) => {
  if (view === 'month') return fmt(anchor, { month: 'long', year: 'numeric' })
  const mon = mondayOf(anchor)
  return `${fmt(mon, { month: 'short', day: 'numeric' })} – ${fmt(addDays(mon, 6), { month: 'short', day: 'numeric' })}`
}

// Calendar state (week ⇄ month, anchor) + display-ready cells. Grid math lives in domain/journal calendar().
export function useWorkoutCalendar({ entries, schedule, today, selected, onSelect }) {
  const [view, setView] = useState('week')
  const [anchor, setAnchor] = useState(today)
  const { weekdays, weeks, summary } = calendar(entries, schedule, anchor, today, view)
  const todayKey = ymd(today)

  const cell = c => {
    if (c.blank) return c
    const active = selected === c.key
    const has = c.entries.length > 0
    const ink = active ? colors.accentInk : null
    const planned = c.planned.length > 0
    const status = [
      has && `${c.entries.length} completed`,
      planned && `planned: ${c.planned.map(r => r.title).join(', ')}`,
      c.rest && 'rest day',
    ]
      .filter(Boolean)
      .join(', ')
    return {
      ...c,
      active,
      has,
      planned,
      tone: active ? 'inverse' : has || c.isToday || planned ? 'default' : 'dim',
      dots: c.entries.slice(0, 3).map((e, i) => ({ key: e.id || i, color: ink ?? colors.accent })),
      ink,
      onPress: () => onSelect(c.key),
      a11y: [fmt(parseYmd(c.key), { weekday: 'long', month: 'long', day: 'numeric' }), c.isToday && 'today', status]
        .filter(Boolean)
        .join(', '),
    }
  }

  return {
    views: ['week', 'month'].map(v => ({
      id: v,
      label: v === 'week' ? 'Week' : 'Month',
      active: view === v,
      onPress: () => setView(v),
    })),
    showToday: !(selected === todayKey && weeks.some(w => w.some(c => c.isToday))),
    goToday: () => {
      setAnchor(today)
      onSelect(todayKey)
    },
    prev: () => setAnchor(shiftAnchor(anchor, view, -1)),
    next: () => setAnchor(shiftAnchor(anchor, view, 1)),
    prevLabel: `Previous ${view}`,
    nextLabel: `Next ${view}`,
    title: rangeLabel(anchor, view),
    summary: [
      `${summary.sessions} session${summary.sessions === 1 ? '' : 's'}`,
      formatMinutes(summary.minutes),
      summary.km > 0 && `${summary.km.toFixed(1)} km`,
    ]
      .filter(Boolean)
      .join(' · '),
    weekdays: weekdays.map(d => ({ key: d, label: d.slice(0, 1) })),
    weeks: weeks.map((row, i) => ({ key: i, cells: row.map(cell) })),
  }
}
