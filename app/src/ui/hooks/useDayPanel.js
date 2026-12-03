import { formatMinutes } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { fullDate } from '@/ui/format'
import { useT } from '@/ui/i18n'

// Selected calendar day, display-ready. Past/today can be logged; today/future can change what's planned.
export function useDayPanel(day) {
  const t = useT()
  const { planned, entries, rest, isToday, isFuture, missed } = day
  const empty = !planned.length && !entries.length && !missed.length
  return {
    title: isToday ? t('common.today') : fullDate(parseYmd(day.key)),
    planned: planned.map((r, i) => ({
      ...r,
      meta: t('day.plannedMeta', {
        exercises: t('count.exercises', { count: r.exercises.length }),
        time: formatMinutes(r.durationMin),
      }),
      showTable: isToday && i === 0,
    })),
    entries: entries.map((e, i) => ({ entry: e, last: i === entries.length - 1 })),
    emptyText: !empty ? null : t(rest ? 'day.restText' : 'day.noWorkout'),
    logLabel: isFuture ? null : t(isToday ? 'day.logToday' : 'day.logPast'),
    canPlan: isFuture || isToday,
    planLabel: t(planned.length ? 'day.changePlan' : 'day.planRoutine'),
    canRest: (isFuture || isToday) && planned.length > 0,
    restLabel: t('plan.makeRest'),
    missed,
    missedLabel: t('day.missed'),
    moveLabel: t('day.moveToday'),
    skipLabel: t('day.skip'),
  }
}
