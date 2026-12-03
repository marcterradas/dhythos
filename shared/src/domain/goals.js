// Personal goals (brief §6.11). A goal stores only its definition; progress is recomputed from the Journal
// on every read, so editing or deleting a workout updates it. Never a Rankeds result.
import { addDays, isYmd, mondayOf, parseYmd, ymd } from 'shared/domain/dates'
import { parseTime } from 'shared/domain/rankeds'
import { num } from 'shared/domain/session'

/**
 * weekly: sessions this week (Mon–Sun) ≥ target · load: heaviest completed set of `exercise` ≥ target kg ·
 * reps: most reps in one completed set of `exercise` · distance: total km of `sport` since the start ·
 * time: best time over `distanceKm` of `sport` ≤ target seconds (lower is better) · custom: marked done by hand.
 */
export const GOAL_TYPES = ['weekly', 'load', 'reps', 'distance', 'time', 'custom']
export const GOAL_SPORTS = ['running', 'cycling', 'swimming']
export const GOAL_DISTANCES = [5, 10, 21.0975, 42.195]

const lowerIsBetter = type => type === 'time'
const norm = s =>
  String(s || '')
    .trim()
    .toLowerCase()

/** Empty form for the goal sheet (all strings, like the inputs). */
export const blankGoalForm = () => ({
  type: 'weekly',
  target: '',
  exercise: '',
  sport: 'running',
  distanceKm: '5',
  label: '',
  dueDate: '',
})

/** Stored goal → form strings, to edit it. */
export const goalForm = g => ({
  ...blankGoalForm(),
  ...g,
  target: g.type === 'time' ? clock(g.target) : g.target == null ? '' : String(g.target),
  distanceKm: g.distanceKm == null ? '5' : String(g.distanceKm),
  exercise: g.exercise ?? '',
  label: g.label ?? '',
  dueDate: g.dueDate ?? '',
})

const clock = sec =>
  sec >= 3600
    ? `${Math.floor(sec / 3600)}:${String(Math.floor(sec / 60) % 60).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
    : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`

/** Form strings → goal input (canonical units: kg, reps, km, seconds, sessions). Only the fields its type uses. */
export function goalFromForm(form) {
  const t = form.type
  return {
    type: t,
    target: t === 'custom' ? null : t === 'time' ? (parseTime(form.target) ?? NaN) : num(form.target),
    ...(t === 'load' || t === 'reps' ? { exercise: form.exercise.trim() } : {}),
    ...(t === 'distance' || t === 'time' ? { sport: form.sport } : {}),
    ...(t === 'time' ? { distanceKm: num(form.distanceKm) } : {}),
    ...(t === 'custom' ? { label: form.label.trim() } : {}),
    dueDate: form.dueDate.trim() || null,
  }
}

/**
 * field → error code; empty object = valid. Client and api run the same check.
 * target: required | positive | whole | format (time) · exercise/label: required · distanceKm: positive ·
 * dueDate: format | past · type/sport: invalid
 */
export function validateGoal(g, todayKey) {
  const errors = {}
  if (!GOAL_TYPES.includes(g.type)) errors.type = 'invalid'
  if (g.type !== 'custom') {
    if (g.target == null) errors.target = 'required'
    else if (Number.isNaN(g.target)) errors.target = g.type === 'time' ? 'format' : 'positive'
    else if (!(g.target > 0)) errors.target = 'positive'
    else if ((g.type === 'weekly' || g.type === 'reps') && !Number.isInteger(g.target)) errors.target = 'whole'
  }
  if ((g.type === 'load' || g.type === 'reps') && !g.exercise) errors.exercise = 'required'
  if ((g.type === 'distance' || g.type === 'time') && !GOAL_SPORTS.includes(g.sport)) errors.sport = 'invalid'
  if (g.type === 'time' && !(g.distanceKm > 0)) errors.distanceKm = 'positive'
  if (g.type === 'custom' && !g.label) errors.label = 'required'
  if (g.dueDate != null) {
    if (!isYmd(g.dueDate) || isNaN(parseYmd(g.dueDate))) errors.dueDate = 'format'
    else if (g.dueDate < todayKey) errors.dueDate = 'past'
  }
  return errors
}

const sets = (entries, exercise) =>
  entries
    .flatMap(e => (e.exercises ?? []).filter(x => norm(x.name) === norm(exercise)).flatMap(x => x.sets))
    .filter(s => s.completed)

const timeOf = e => e.elapsedSec ?? (e.durationMin ? e.durationMin * 60 : null)

/**
 * Where a goal stands today. Only entries from its start date count (weekly: this week).
 * → { current: number | null (null = nothing recorded yet), progress 0..1, reached, remaining: number | null }
 * Higher-is-better: current / target, capped at 1. Time: no ratio (it would mislead); progress goes from the
 * first recorded time (baseline) to the target, and `remaining` is the seconds still to cut.
 */
export function goalProgress(goal, entries, today) {
  if (goal.type === 'custom') {
    const reached = goal.status === 'done'
    return { current: null, progress: reached ? 1 : 0, reached, remaining: null }
  }
  const from = goal.type === 'weekly' ? ymd(mondayOf(today)) : goal.startDate
  const list = entries.filter(e => e.date >= from && e.date <= ymd(today))
  let current = null
  let baseline = null
  if (goal.type === 'weekly') current = list.length
  if (goal.type === 'distance')
    current =
      Math.round(list.filter(e => e.sport === goal.sport).reduce((a, e) => a + (e.distanceKm || 0), 0) * 10) / 10
  if (goal.type === 'load' || goal.type === 'reps') {
    const field = goal.type === 'load' ? 'externalLoadKg' : 'reps'
    const values = sets(list, goal.exercise).map(s => num(s[field]) || 0)
    current = values.length ? Math.max(...values) : null
  }
  if (goal.type === 'time') {
    const times = list
      .filter(e => e.sport === goal.sport && e.distanceKm === goal.distanceKm && timeOf(e))
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(timeOf)
    current = times.length ? Math.min(...times) : null
    baseline = times[0] ?? null
  }
  if (current == null) return { current, progress: 0, reached: false, remaining: null }
  if (lowerIsBetter(goal.type)) {
    const reached = current <= goal.target
    const span = baseline - goal.target
    const progress = reached ? 1 : span > 0 ? Math.max(0, (baseline - current) / span) : 0
    return { current, progress, reached, remaining: reached ? 0 : current - goal.target }
  }
  const reached = current >= goal.target
  return {
    current,
    progress: Math.min(1, current / goal.target),
    reached,
    remaining: Math.max(0, goal.target - current),
  }
}

/** Active goals first, then paused, then done; newest first inside each. */
export const sortGoals = goals =>
  [...goals].sort(
    (a, b) =>
      ['active', 'paused', 'done'].indexOf(a.status) - ['active', 'paused', 'done'].indexOf(b.status) ||
      b.startDate.localeCompare(a.startDate),
  )

// ponytail: assert self-check (brief §6.11 examples); becomes a unit test when tests land.
{
  const today = parseYmd('2026-03-11') // a Wednesday
  const key = ymd(today)
  const run = (date, min) => ({ id: date, date, sport: 'running', distanceKm: 5, durationMin: min })
  const lift = (date, kg, reps) => ({
    id: date,
    date,
    sport: 'strength',
    exercises: [
      {
        name: 'Bench Press',
        sets: [
          { externalLoadKg: kg, reps, completed: true },
          { externalLoadKg: 200, reps: 1, completed: false },
        ],
      },
    ],
  })
  const entries = [
    run('2026-03-01', 30),
    run('2026-03-08', 27),
    lift('2026-03-10', 95, 6),
    lift(ymd(addDays(today, -40)), 120, 1),
  ]
  const g = x => ({ startDate: '2026-03-01', status: 'active', ...x })
  const p = x => goalProgress(g(x), entries, today)
  if (p({ type: 'weekly', target: 4 }).current !== 1) fail('weekly counts this week only (Mon 9 → Wed 11)')
  if (p({ type: 'load', target: 100, exercise: 'bench press' }).progress !== 0.95)
    fail('load: completed sets since start')
  if (p({ type: 'reps', target: 5, exercise: 'Bench Press' }).reached !== true) fail('reps reached')
  if (p({ type: 'distance', target: 20, sport: 'running' }).current !== 10) fail('distance total')
  const time = p({ type: 'time', target: 25 * 60, sport: 'running', distanceKm: 5 })
  if (time.current !== 27 * 60 || time.remaining !== 120 || Math.abs(time.progress - 0.6) > 1e-9)
    fail('time: baseline 30:00 → 27:00 of 25:00 = 60%')
  if (p({ type: 'time', target: 25 * 60, sport: 'cycling', distanceKm: 5 }).current !== null)
    fail('time: nothing recorded')
  const errs = validateGoal(goalFromForm({ ...blankGoalForm(), type: 'time', target: '25:61' }), key)
  if (errs.target !== 'format') fail('time format')
  if (validateGoal(goalFromForm({ ...blankGoalForm(), type: 'weekly', target: '3.5' }), key).target !== 'whole')
    fail('whole sessions')
  if (validateGoal(goalFromForm({ ...blankGoalForm(), type: 'custom', dueDate: '2026-03-10' }), key).dueDate !== 'past')
    fail('past due')
  if (
    Object.keys(validateGoal(goalFromForm({ ...blankGoalForm(), type: 'load', target: '100', exercise: 'Squat' }), key))
      .length
  )
    fail('valid load')
  if (goalForm(g({ type: 'time', target: 1500 })).target !== '25:00') fail('time back to the form')
}
function fail(msg) {
  throw new Error(`goals: ${msg}`)
}
