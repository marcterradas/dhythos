import { useState } from 'react'
import { dayInfo, sportsIn } from 'shared/domain/journal'
import { sportOf } from 'shared/domain/catalog'
import { parseYmd } from 'shared/domain/dates'
import { longDate } from '@/ui/format'
import { useT } from '@/ui/i18n'

const RECENT = 5

// Log tab: selected calendar day, sport filter over the history, show all / recent.
export function useLog({ entries, schedule, todayKey, active, next }) {
  const t = useT()
  const [selected, setSelected] = useState(todayKey)
  const [sport, setSport] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const history = sport ? entries.filter(e => e.sport === sport) : entries
  const sports = sportsIn(entries)
  const sessions = showAll ? history : history.slice(0, RECENT)
  return {
    startLabel: t(active ? 'log.resume' : 'log.start'),
    today: parseYmd(todayKey),
    selected,
    setSelected,
    day: dayInfo(parseYmd(selected), entries, schedule, todayKey),
    next:
      next &&
      t('log.next', {
        title: next.routine.title,
        when: next.key === todayKey ? t('log.today') : longDate(parseYmd(next.key)),
      }),
    count: t('log.count', { count: history.length }),
    filters:
      sports.length > 1
        ? [
            { id: 'all', label: t('common.all'), active: !sport, onPress: () => setSport(null) },
            ...sports.map(s => ({
              id: s,
              label: sportOf(s) ? t(`sport.${s}`) : s,
              active: sport === s,
              onPress: () => setSport(s),
            })),
          ]
        : [],
    empty: !entries.length,
    sessions: sessions.map((e, i) => ({ entry: e, last: i === sessions.length - 1 })),
    moreLabel:
      history.length > RECENT ? (showAll ? t('log.showLess') : t('log.showAll', { count: history.length })) : null,
    toggleAll: () => setShowAll(!showAll),
  }
}
