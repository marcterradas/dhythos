import { formatMinutes } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { useT } from '@/ui/i18n'

// Top of the Journal: `next` (what the main button acts on: the running workout, else today's first planned routine, else
// a welcome for a new account, else nothing) and the button itself: resume it, start it straight away, or open the start sheet. The selected day lives in useJournal.
export function useLog({ todayKey, active, todayRoutines, entries, routines }, { onStartWorkout, onStartRoutine }) {
  const t = useT()
  const routine = !active && todayRoutines[0]
  const isNew = !entries.length && !routines.length
  return {
    next: active
      ? { overline: t('start.inProgress'), title: active.title }
      : routine
        ? {
            overline: t('log.next'),
            title: routine.title,
            meta: t('day.plannedMeta', {
              exercises: t('count.exercises', { count: routine.exercises.length }),
              time: formatMinutes(routine.durationMin),
            }),
          }
        : isNew && { overline: t('log.welcome'), title: t('log.firstTitle'), meta: t('log.firstText') },
    startLabel: t(active ? 'log.resume' : 'log.start'),
    onStart: routine ? () => onStartRoutine(routine.id) : onStartWorkout,
    libraryLabel: t('journal.library'),
    today: parseYmd(todayKey),
  }
}
