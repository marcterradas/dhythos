import { useState } from 'react'
import { plannedIds } from 'shared/domain/plan'
import { formatMinutes, weekdayId } from 'shared/domain/journal'
import { WEEKDAYS } from 'shared/domain/catalog'
import { parseYmd } from 'shared/domain/dates'
import { fullDate } from '@/ui/format'

// Plan sheet: which routines go on a date (none = rest), and whether that's for this date only
// or every same weekday from it on. Starts from what the plan already says for that date.
export function usePlanSheet({ date, scope: initialScope = 'date', plan, routines, todayKey, onSave }) {
  const [ids, setIds] = useState(() => plannedIds(plan, date))
  const [scope, setScope] = useState(initialScope)
  const d = parseYmd(date)
  const weekday = WEEKDAYS.find(w => w.id === weekdayId(d)).long
  const toggle = id => setIds(cur => (cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]))
  return {
    title: date === todayKey ? `Today · ${fullDate(d)}` : fullDate(d),
    rows: routines.map(r => ({
      id: r.id,
      sport: r.sport,
      title: r.title,
      sub: [`${r.exercises.length} exercises`, formatMinutes(r.durationMin), r.from && `from ${r.from.name}`]
        .filter(Boolean)
        .join(' · '),
      on: ids.includes(r.id),
      toggle: () => toggle(r.id),
    })),
    scopes: [
      ['date', 'Only this date'],
      ['series', `Every ${weekday} from now`],
    ].map(([id, label]) => ({ id, label, active: scope === id, onPress: () => setScope(id) })),
    summary: ids.length ? `${ids.length} routine${ids.length === 1 ? '' : 's'} planned` : 'Rest day',
    saveLabel: ids.length ? 'Save plan' : 'Make it a rest day',
    save: () => onSave(ids, scope),
  }
}
