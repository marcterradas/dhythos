import { useState } from 'react'
import { dayInfo, sportsIn } from 'shared/domain/journal'
import { sportOf } from 'shared/domain/catalog'
import { parseYmd } from 'shared/domain/dates'
import { longDate } from '@/ui/format'

const RECENT = 5

// Log tab: selected calendar day, sport filter over the history, show all / recent.
export function useLog({ entries, schedule, todayKey, active, next }) {
  const [selected, setSelected] = useState(todayKey)
  const [sport, setSport] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const history = sport ? entries.filter(e => e.sport === sport) : entries
  const sports = sportsIn(entries)
  const sessions = showAll ? history : history.slice(0, RECENT)
  return {
    startLabel: active ? 'Resume workout' : 'Start workout',
    today: parseYmd(todayKey),
    selected,
    setSelected,
    day: dayInfo(parseYmd(selected), entries, schedule, todayKey),
    next: next && `Next: ${next.routine.title} · ${next.key === todayKey ? 'today' : longDate(parseYmd(next.key))}`,
    count: `${history.length} logged`,
    filters:
      sports.length > 1
        ? [
            { id: 'all', label: 'All', active: !sport, onPress: () => setSport(null) },
            ...sports.map(s => ({
              id: s,
              label: sportOf(s)?.label ?? s,
              active: sport === s,
              onPress: () => setSport(s),
            })),
          ]
        : [],
    empty: !entries.length,
    sessions: sessions.map((e, i) => ({ entry: e, last: i === sessions.length - 1 })),
    moreLabel: history.length > RECENT ? (showAll ? 'Show less' : `Show all ${history.length} sessions`) : null,
    toggleAll: () => setShowAll(!showAll),
  }
}
