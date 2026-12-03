import { useState } from 'react'
import { clock, elapsedMs, progress } from 'shared/domain/session'
import { parseYmd } from 'shared/domain/dates'
import { longDate } from '@/ui/format'

// Start Workout sheet options, display-ready. A running workout only offers Resume / Discard (confirmed).
export function useStartWorkout({ today, saved, recent, active, onStart, onDiscard }) {
  const [confirm, setConfirm] = useState(false)
  const p = active && progress(active)
  return {
    active: active && {
      title: active.title,
      status: `${p.done}/${p.total} sets · ${clock(elapsedMs(active, Date.now()))} elapsed`,
      lossText: `${p.done ? `${p.done} completed set${p.done === 1 ? '' : 's'} will be lost.` : 'Nothing logged yet.'} This can't be undone.`,
    },
    confirm,
    askDiscard: () => setConfirm(true),
    keep: () => setConfirm(false),
    discard: () => { setConfirm(false); onDiscard() },
    today: today && {
      id: 'today', sport: today.sport, title: today.title,
      sub: `${today.exercises.length} exercises · ${today.durationMin} min`,
      onPress: () => onStart({ kind: 'plan', day: today.day }),
    },
    startEmpty: () => onStart({ kind: 'empty' }),
    routines: saved.map(w => ({
      id: w.id, sport: w.sport, title: w.title,
      sub: [`${w.exercises.length} exercises`, w.durationMin && `${w.durationMin} min`].filter(Boolean).join(' · '),
      onPress: () => onStart({ kind: 'saved', id: w.id }),
    })),
    recent: recent.map(e => ({
      id: e.id, sport: e.sport, title: e.title,
      sub: `${longDate(parseYmd(e.date))} · ${e.exercises.length} exercises`,
      onPress: () => onStart({ kind: 'repeat', id: e.id }),
    })),
  }
}
