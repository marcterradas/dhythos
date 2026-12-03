import { useState } from 'react'
import { sportsIn } from 'shared/domain/journal'
import { PERIODS, periodRange } from 'shared/domain/progress'
import { sportOf } from 'shared/domain/catalog'
import { parseYmd } from 'shared/domain/dates'
import { longDate } from '@/ui/format'
import { useT } from '@/ui/i18n'

const RECENT = 5

// Log tab: history with sport + period filters, show all / recent. The selected day lives in useJournal.
export function useLog({ entries, todayKey, active, next }) {
  const t = useT()
  const [range, setRange] = useState('all')
  const [sport, setSport] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const { from } = periodRange(range, parseYmd(todayKey))
  const history = entries.filter(e => (!sport || e.sport === sport) && (!from || e.date >= from))
  const sports = sportsIn(entries)
  const sessions = showAll ? history : history.slice(0, RECENT)
  return {
    startLabel: t(active ? 'log.resume' : 'log.start'),
    today: parseYmd(todayKey),
    ranges: Object.keys(PERIODS).map(id => ({
      id,
      label: t(`progress.period.${id}`),
      active: range === id,
      onPress: () => setRange(id),
    })),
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
    noMatch: !!entries.length && !history.length && t('log.noMatch'),
    sessions: sessions.map((e, i) => ({ entry: e, last: i === sessions.length - 1 })),
    moreLabel:
      history.length > RECENT ? (showAll ? t('log.showLess') : t('log.showAll', { count: history.length })) : null,
    toggleAll: () => setShowAll(!showAll),
  }
}
