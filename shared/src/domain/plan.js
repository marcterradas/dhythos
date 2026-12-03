// Routines + weekly plan rules (brief §6.9). Pure: the app previews with these, the api re-runs them.
// The plan is a recurrence definition (rules) plus per-date exceptions; occurrences are derived, never stored,
// so the calendar can show any future week without creating records.
import { addDays, parseYmd, ymd } from 'shared/domain/dates'
import { WEEKDAYS } from 'shared/domain/catalog'

const weekdayOf = key => WEEKDAYS[(parseYmd(key).getDay() + 6) % 7].id
const dayBefore = key => ymd(addDays(parseYmd(key), -1))

/** Routine ids planned on a date (ymd): the date's exception if any, else the active weekday rules. */
export function plannedIds(plan, key) {
  if (!plan) return []
  const ex = plan.exceptions.find(e => e.date === key)
  if (ex) return ex.routineIds
  const wd = weekdayOf(key)
  return plan.rules.filter(r => r.weekday === wd && r.from <= key && (!r.until || key <= r.until)).map(r => r.routineId)
}

/** Routines planned on a date (missing routines skipped). */
export const plannedOn = (plan, routines, key) =>
  plannedIds(plan, key).map(id => routines.find(r => r.id === id)).filter(Boolean)

/**
 * New plan after setting `ids` on `key`.
 * scope 'date': an exception for that date only. scope 'series': that weekday's rules end the day before,
 * new rules start on `key`; later exceptions on that weekday are dropped (the series wins).
 */
export function editPlan(plan, key, ids, scope, makeId) {
  const unique = [...new Set(ids)]
  if (scope === 'date') {
    return { ...plan, exceptions: [...plan.exceptions.filter(e => e.date !== key), { date: key, routineIds: unique }] }
  }
  const wd = weekdayOf(key)
  const kept = plan.rules
    .filter(r => r.weekday !== wd || r.from < key)
    .map(r => (r.weekday === wd && (!r.until || r.until >= key) ? { ...r, until: dayBefore(key) } : r))
  return {
    rules: [...kept, ...unique.map(routineId => ({ id: makeId(), weekday: wd, routineId, from: key, until: null }))],
    exceptions: plan.exceptions.filter(e => e.date < key || weekdayOf(e.date) !== wd),
  }
}

/** Deleting a routine: gone from today on (rules end yesterday, future exceptions lose it). History untouched. */
export function dropRoutine(plan, routineId, todayKey) {
  return {
    rules: plan.rules
      .filter(r => r.routineId !== routineId || r.from < todayKey)
      .map(r => (r.routineId === routineId && (!r.until || r.until >= todayKey) ? { ...r, until: dayBefore(todayKey) } : r)),
    exceptions: plan.exceptions.map(e => (e.date >= todayKey ? { ...e, routineIds: e.routineIds.filter(id => id !== routineId) } : e)),
  }
}

/** Next planned routine not yet done, from today, within two weeks: { key, routine } | null. */
export function nextPlanned(plan, routines, entries, today) {
  for (let i = 0; i < 14; i++) {
    const key = ymd(addDays(today, i))
    const done = entries.filter(e => e.date === key).map(e => e.templateId)
    const routine = plannedOn(plan, routines, key).find(r => !done.includes(r.id))
    if (routine) return { key, routine }
  }
  return null
}

/** Next date (ymd, today included) that falls on a weekday. */
export function nextDateOf(weekday, today) {
  const offset = (WEEKDAYS.findIndex(d => d.id === weekday) - (today.getDay() + 6) % 7 + 7) % 7
  return ymd(addDays(today, offset))
}

/** The weekly view: per weekday, the routines its rules plan from `todayKey` on. */
export const weekRules = (plan, routines, todayKey) => WEEKDAYS.map(d => ({
  ...d,
  routines: plan.rules
    .filter(r => r.weekday === d.id && (!r.until || r.until >= todayKey))
    .map(r => routines.find(x => x.id === r.routineId)).filter(Boolean),
}))

// ---- Routines -----------------------------------------------------------------------------

export const REST_STEPS = [0, 60, 90, 120, 180]

export const blankRoutine = () => ({ title: '', sport: 'strength', notes: '', durationMin: 45, from: null, exercises: [] })

/** field → message; empty = valid. `exercises.<i>` keys point at one line. */
export function validateRoutine(r) {
  const errors = {}
  const title = String(r.title ?? '').trim()
  if (!title) errors.title = 'Give the routine a name.'
  else if (title.length > 60) errors.title = 'Keep it under 60 characters.'
  if (!r.sport) errors.sport = 'Pick a sport.'
  if (!(r.durationMin > 0 && r.durationMin <= 600)) errors.durationMin = 'Between 1 and 600 minutes.'
  if (!r.exercises?.length) errors.exercises = 'Add at least one exercise.'
  ;(r.exercises ?? []).forEach((x, i) => {
    if (!String(x.name ?? '').trim()) errors[`exercises.${i}`] = 'Name the exercise.'
    else if (!(Number.isInteger(x.sets) && x.sets >= 1 && x.sets <= 20)) errors[`exercises.${i}`] = 'Sets: 1 to 20.'
    else if (String(x.reps ?? '').length > 20) errors[`exercises.${i}`] = 'Target: 20 characters max.'
  })
  return errors
}

/** "Push", taken → "Push (copy)", then "Push (copy 2)"… */
export function copyName(title, taken) {
  const base = `${title.replace(/ \(copy( \d+)?\)$/, '')} (copy`
  for (let n = 1; ; n++) {
    const name = n === 1 ? `${base})` : `${base} ${n})`
    if (!taken.includes(name)) return name
  }
}

/** Average after my rating (`mine` = my previous stars or null): { rating (1 decimal), ratings }. */
export function applyRating(avg, count, mine, stars) {
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw new Error('Rating is 1 to 5 stars')
  const total = avg * count - (mine ?? 0) + stars
  const n = count + (mine == null ? 1 : 0)
  return { rating: Math.round((total / n) * 10) / 10, ratings: n }
}

// ponytail: assert self-check; becomes a unit test when tests land.
{
  let n = 0
  const id = () => `r${++n}`
  const plan = { rules: [{ id: 'a', weekday: 'mon', routineId: 'push', from: '2026-01-01', until: null }], exceptions: [] }
  if (plannedIds(plan, '2026-01-05').join() !== 'push') throw new Error('plan: monday recurrence broken')
  const once = editPlan(plan, '2026-01-05', ['legs'], 'date', id)
  if (plannedIds(once, '2026-01-05').join() !== 'legs' || plannedIds(once, '2026-01-12').join() !== 'push') throw new Error('plan: single-date edit leaked')
  const series = editPlan(once, '2026-01-12', [], 'series', id)
  if (plannedIds(series, '2026-01-19').length || plannedIds(series, '2026-01-05').join() !== 'legs') throw new Error('plan: series edit broken')
  const gone = dropRoutine(plan, 'push', '2026-01-10')
  if (plannedIds(gone, '2026-01-05').join() !== 'push' || plannedIds(gone, '2026-01-12').length) throw new Error('plan: delete broken')
  if (copyName('Push (copy)', ['Push (copy)']) !== 'Push (copy 2)') throw new Error('plan: copy name broken')
  if (applyRating(4, 3, null, 5).rating !== 4.3 || applyRating(4, 3, 3, 5).ratings !== 3) throw new Error('plan: rating broken')
}
