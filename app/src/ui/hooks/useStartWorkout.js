import { useState } from 'react'
import { clock, elapsedMs, progress } from 'shared/domain/session'
import { parseYmd } from 'shared/domain/dates'
import { longDate } from '@/ui/format'

const option = (r, onStart) => ({
  id: r.id,
  sport: r.sport,
  title: r.title,
  sub: [`${r.exercises.length} exercises`, r.durationMin && `${r.durationMin} min`].filter(Boolean).join(' · '),
  onPress: () => onStart({ kind: 'routine', id: r.id }),
})

// Start Workout sheet options, display-ready. A running workout only offers Resume / Discard (confirmed).
export function useStartWorkout({ today, routines, recent, active, onStart, onDiscard }) {
  const [confirm, setConfirm] = useState(false)
  const [now] = useState(() => Date.now())
  const p = active && progress(active)
  return {
    active: active && {
      title: active.title,
      status: `${p.done}/${p.total} sets · ${clock(elapsedMs(active, now))} elapsed`,
      lossText: `${p.done ? `${p.done} completed set${p.done === 1 ? '' : 's'} will be lost.` : 'Nothing logged yet.'} This can't be undone.`,
    },
    confirm,
    askDiscard: () => setConfirm(true),
    keep: () => setConfirm(false),
    discard: () => {
      setConfirm(false)
      onDiscard()
    },
    today: today.map(r => option(r, onStart)),
    startEmpty: () => onStart({ kind: 'empty' }),
    routines: routines.filter(r => !today.includes(r)).map(r => option(r, onStart)),
    recent: recent.map(e => ({
      id: e.id,
      sport: e.sport,
      title: e.title,
      sub: `${longDate(parseYmd(e.date))} · ${e.exercises.length} exercises`,
      onPress: () => onStart({ kind: 'repeat', id: e.id }),
    })),
  }
}
