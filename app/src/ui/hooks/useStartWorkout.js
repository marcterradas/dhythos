import { useState } from 'react'
import { clock, elapsedMs, progress } from 'shared/domain/session'
import { parseYmd } from 'shared/domain/dates'
import { longDate } from '@/ui/format'
import { useT } from '@/ui/i18n'

const option = (r, onStart, t) => ({
  id: r.id,
  sport: r.sport,
  title: r.title,
  sub: [
    t('count.exercises', { count: r.exercises.length }),
    r.durationMin && t('count.minutes', { count: r.durationMin }),
  ]
    .filter(Boolean)
    .join(' · '),
  onPress: () => onStart({ kind: 'routine', id: r.id }),
})

const norm = s => String(s ?? '').toLowerCase()
/** Title or any exercise name contains the query. */
const matches = (item, q) =>
  !q || [item.title, ...(item.exercises ?? []).map(x => x.name)].some(x => norm(x).includes(q))

// Start Workout sheet options, display-ready, filtered by the search box. A running workout only offers
// Resume / Discard (confirmed).
export function useStartWorkout({ today, routines, recent, active, onStart, onDiscard }) {
  const t = useT()
  const [confirm, setConfirm] = useState(false)
  const [query, setQuery] = useState('')
  const q = norm(query).trim()
  const [now] = useState(() => Date.now())
  const p = active && progress(active)
  return {
    active: active && {
      title: active.title,
      status: t('start.status', { done: p.done, total: p.total, clock: clock(elapsedMs(active, now)) }),
      lossText: `${p.done ? t('start.lost', { count: p.done }) : t('start.nothingLogged')} ${t('start.noUndo')}`,
    },
    confirm,
    askDiscard: () => setConfirm(true),
    keep: () => setConfirm(false),
    discard: () => {
      setConfirm(false)
      onDiscard()
    },
    query,
    setQuery,
    searching: !!q,
    // A new account has nothing to search or schedule yet.
    canSearch: routines.length + recent.length > 0,
    showScheduled: routines.length > 0,
    today: today.filter(r => matches(r, q)).map(r => option(r, onStart, t)),
    startEmpty: () => onStart({ kind: 'empty' }),
    routines: routines.filter(r => !today.includes(r) && matches(r, q)).map(r => option(r, onStart, t)),
    recent: recent
      .filter(e => matches(e, q))
      .map(e => ({
        id: e.id,
        sport: e.sport,
        title: e.title,
        sub: `${longDate(parseYmd(e.date))} · ${t('count.exercises', { count: e.exercises.length })}`,
        onPress: () => onStart({ kind: 'repeat', id: e.id }),
      })),
  }
}
