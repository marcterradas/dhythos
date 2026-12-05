import { parseYmd } from 'shared/domain/dates'
import { longDate } from '@/ui/format'
import { useT } from '@/ui/i18n'

// Log tab: Start/Resume label and the next planned routine. The selected day lives in useJournal.
export function useLog({ todayKey, active, next }) {
  const t = useT()
  return {
    startLabel: t(active ? 'log.resume' : 'log.start'),
    libraryLabel: t('journal.library'),
    today: parseYmd(todayKey),
    next:
      next &&
      t('log.next', {
        title: next.routine.title,
        when: next.key === todayKey ? t('log.today') : longDate(parseYmd(next.key)),
      }),
  }
}
