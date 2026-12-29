import { useState } from 'react'
import { plannedIds } from 'shared/domain/plan'
import { formatMinutes, weekdayId } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { fullDate, weekdayName } from '@/ui/format'
import { useT } from '@/ui/i18n'

// Plan sheet: which routines go on a date (none = rest), and whether that's for this date only
// or every same weekday from it on. Starts from what the plan already says for that date.
export function usePlanSheet({ date, scope: initialScope = 'date', plan, routines, todayKey, onSave }) {
  const t = useT()
  const [ids, setIds] = useState(() => plannedIds(plan, date))
  const [scope, setScope] = useState(initialScope)
  const d = parseYmd(date)
  const weekday = weekdayName(weekdayId(d))
  const toggle = id => setIds(cur => (cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]))
  return {
    title: date === todayKey ? t('plan.todayTitle', { date: fullDate(d) }) : fullDate(d),
    noRoutines: !routines.length,
    rows: routines.map(r => ({
      id: r.id,
      sport: r.sport,
      title: r.title,
      sub: [
        t('count.exercises', { count: r.exercises.length }),
        formatMinutes(r.durationMin),
        r.from && t('plan.from', { name: r.from.name }),
      ]
        .filter(Boolean)
        .join(' · '),
      on: ids.includes(r.id),
      toggle: () => toggle(r.id),
    })),
    scopes: [
      ['date', t('plan.onlyDate')],
      ['series', t('plan.every', { weekday })],
    ].map(([id, label]) => ({ id, label, active: scope === id, onPress: () => setScope(id) })),
    summary: ids.length ? t('plan.planned', { count: ids.length }) : t('common.restDay'),
    saveLabel: t(ids.length ? 'plan.save' : 'plan.makeRest'),
    save: () => onSave(ids, scope),
  }
}
