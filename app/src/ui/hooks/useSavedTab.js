import { useState } from 'react'
import { formatMinutes } from 'shared/domain/journal'
import { nextDateOf, weekRules } from 'shared/domain/plan'
import { sportOf } from 'shared/domain/catalog'
import { parseYmd } from 'shared/domain/dates'
import { longDate, weekdayName } from '@/ui/format'
import { useT } from '@/ui/i18n'

const norm = s => String(s ?? '').toLowerCase()

// Saved tab: routine library (search, sport filter, actions with delete confirm) and the weekly plan (one row per weekday).
export function useSavedTab({ routines, plan, todayKey }, { onStart, onDuplicate, onDelete, onPlan }) {
  const t = useT()
  const [query, setQuery] = useState('')
  const [sport, setSport] = useState(null)
  const [confirmId, setConfirmId] = useState(null)
  const sports = [...new Set(routines.map(r => r.sport))]
  const q = norm(query).trim()
  const list = routines.filter(
    r =>
      (!sport || r.sport === sport) &&
      (!q || [r.title, ...r.exercises.map(x => x.name)].some(x => norm(x).includes(q))),
  )
  const today = parseYmd(todayKey)
  return {
    query,
    setQuery,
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
    empty: !routines.length,
    noMatch: routines.length > 0 && !list.length,
    routines: list.map((r, i) => ({
      ...r,
      last: i === list.length - 1,
      meta: [
        t('count.exercises', { count: r.exercises.length }),
        formatMinutes(r.durationMin),
        r.lastUsed && t('saved.lastDone', { date: longDate(parseYmd(r.lastUsed)) }),
      ]
        .filter(Boolean)
        .join(' · '),
      fromLabel: r.from ? t('saved.imported', { name: r.from.name }) : null,
      editHref: `/routine/${r.id}`,
      start: () => onStart(r.id),
      duplicate: () => onDuplicate(r.id),
      confirming: confirmId === r.id,
      askDelete: () => setConfirmId(r.id),
      keep: () => setConfirmId(null),
      remove: () => {
        setConfirmId(null)
        onDelete(r.id)
      },
    })),
    week: weekRules(plan, routines, todayKey).map(d => ({
      id: d.id,
      label: weekdayName(d.id),
      titles: d.routines.length ? d.routines.map(r => r.title).join(' + ') : t('common.rest'),
      rest: !d.routines.length,
      edit: () => onPlan(nextDateOf(d.id, today), 'series'),
    })),
  }
}
