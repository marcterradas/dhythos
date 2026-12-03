import { formatMinutes } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { fullDate } from '@/ui/format'

// Selected calendar day, display-ready. Past/today can be logged; today/future can change what's planned.
export function useDayPanel(day) {
  const { planned, entries, rest, isToday, isFuture } = day
  const empty = !planned.length && !entries.length
  return {
    title: isToday ? 'Today' : fullDate(parseYmd(day.key)),
    planned: planned.map((r, i) => ({
      ...r,
      meta: `Planned · ${r.exercises.length} exercises · ${formatMinutes(r.durationMin)}`,
      showTable: isToday && i === 0,
    })),
    entries: entries.map((e, i) => ({ entry: e, last: i === entries.length - 1 })),
    emptyText: !empty ? null : rest ? 'Rest day. Recovery is part of training.' : 'No workout recorded.',
    logLabel: isFuture ? null : isToday ? '+ Log a finished session' : '+ Log a session for this day',
    canPlan: isFuture || isToday,
    planLabel: planned.length ? 'Change plan' : 'Plan a routine',
  }
}
