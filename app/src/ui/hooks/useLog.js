import { parseYmd } from 'shared/domain/dates'
import { useT } from '@/ui/i18n'

// Main Journal button: Resume a running workout, else start today's first planned routine straight away (its title
// on the button), else open the start sheet. The selected day lives in useJournal.
export function useLog({ todayKey, active, todayRoutines }, { onStartWorkout, onStartRoutine }) {
  const t = useT()
  const routine = !active && todayRoutines[0]
  return {
    startLabel: active ? t('log.resume') : routine ? t('log.startRoutine', { title: routine.title }) : t('log.start'),
    onStart: routine ? () => onStartRoutine(routine.id) : onStartWorkout,
    libraryLabel: t('journal.library'),
    today: parseYmd(todayKey),
  }
}
