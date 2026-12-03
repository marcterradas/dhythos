import { formatMinutes } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { fullDate } from '@/ui/format'

// Selected calendar day, display-ready. Past/today can be logged; today/future can edit the plan.
export function useDayPanel(day) {
  const { planned, entries, rest, isToday, isFuture } = day
  const empty = !planned && !entries.length
  return {
    title: isToday ? 'Today' : fullDate(parseYmd(day.key)),
    planned: planned && {
      ...planned,
      meta: `Planned · ${planned.exercises.length} exercises · ${formatMinutes(planned.durationMin)}`,
      showTable: isToday,
    },
    entries: entries.map((e, i) => ({ entry: e, last: i === entries.length - 1 })),
    emptyText: !empty ? null : rest ? 'Rest day. Recovery is part of training.' : isFuture ? 'Nothing planned.' : 'No workout recorded.',
    logLabel: isFuture ? null : isToday ? '+ Log a finished session' : '+ Log a session for this day',
    canEditPlan: isFuture || isToday,
  }
}
