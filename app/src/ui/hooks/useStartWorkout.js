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

// Start Workout sheet options, display-ready. A running workout only offers Resume / Discard (confirmed).
export function useStartWorkout({ today, routines, recent, active, onStart, onDiscard }) {
  const t = useT()
  const [confirm, setConfirm] = useState(false)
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
    today: today.map(r => option(r, onStart, t)),
    startEmpty: () => onStart({ kind: 'empty' }),
    routines: routines.filter(r => !today.includes(r)).map(r => option(r, onStart, t)),
    recent: recent.map(e => ({
      id: e.id,
      sport: e.sport,
      title: e.title,
      sub: `${longDate(parseYmd(e.date))} · ${t('count.exercises', { count: e.exercises.length })}`,
      onPress: () => onStart({ kind: 'repeat', id: e.id }),
    })),
  }
}
