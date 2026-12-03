import { useState } from 'react'
import { calendar, formatMinutes, shiftAnchor } from 'shared/domain/journal'
import { addDays, mondayOf, parseYmd, ymd } from 'shared/domain/dates'
import { useColors } from '@/ui/theme'
import { getLocale, useT } from '@/ui/i18n'
import { weekdayName } from '@/ui/format'
import { WEEKDAYS } from 'shared/domain/catalog'

const fmt = (d, o) => new Intl.DateTimeFormat(getLocale(), o).format(d)
const rangeLabel = (anchor, view) => {
  if (view === 'month') return fmt(anchor, { month: 'long', year: 'numeric' })
  const mon = mondayOf(anchor)
  return `${fmt(mon, { month: 'short', day: 'numeric' })} – ${fmt(addDays(mon, 6), { month: 'short', day: 'numeric' })}`
}

// Calendar state (week ⇄ month, anchor) + display-ready cells. Grid math lives in domain/journal calendar().
export function useWorkoutCalendar({ entries, schedule, today, selected, onSelect }) {
  const colors = useColors()
  const t = useT()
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
      has && t('cal.a11yCompleted', { count: c.entries.length }),
      planned && t('cal.a11yPlanned', { titles: c.planned.map(r => r.title).join(', ') }),
      c.rest && t('cal.a11yRest'),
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
      a11y: [
        fmt(parseYmd(c.key), { weekday: 'long', month: 'long', day: 'numeric' }),
        c.isToday && t('log.today'),
        status,
      ]
        .filter(Boolean)
        .join(', '),
    }
  }

  return {
    views: ['week', 'month'].map(v => ({
      id: v,
      label: t(`cal.${v}`),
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
    prevLabel: t(`cal.prev.${view}`),
    nextLabel: t(`cal.next.${view}`),
    title: rangeLabel(anchor, view),
    summary: [
      t('count.sessions', { count: summary.sessions }),
      formatMinutes(summary.minutes),
      summary.km > 0 && `${summary.km.toFixed(1)} km`,
    ]
      .filter(Boolean)
      .join(' · '),
    weekdays: weekdays.map((d, i) => ({ key: d, label: weekdayName(WEEKDAYS[i].id, 'narrow') })),
    weeks: weeks.map((row, i) => ({ key: i, cells: row.map(cell) })),
  }
}
