// Personal goals (brief §6.11), cut down to what a chart can show: a weekly session count (Saved › Weekly plan)
// and a target weight per exercise (a line on its Progress chart). One goal of each kind per key.
// A goal stores only its definition; progress is recomputed from the Journal on every read. Never a Rankeds result.
import { mondayOf, ymd } from 'shared/domain/dates'
import { isWorking, num } from 'shared/domain/session'

/** weekly: sessions this week (Mon–Sun) ≥ target · load: heaviest working set of `exercise` since the start ≥ target kg. */
export const GOAL_TYPES = ['weekly', 'load']

const norm = s =>
  String(s || '')
    .trim()
    .toLowerCase()

/** The weekly goal, if any. */
export const weeklyGoal = goals => goals.find(g => g.type === 'weekly') ?? null
/** The target weight set for this exercise, if any. */
export const exerciseGoal = (goals, exercise) =>
  goals.find(g => g.type === 'load' && norm(g.exercise) === norm(exercise)) ?? null

/** Form strings for the goal sheet: a stored goal to edit it, or a new one of `type` (load needs its exercise). */
export const goalForm = (g = {}) => ({
  type: g.type ?? 'weekly',
  exercise: g.exercise ?? '',
  target: g.target == null ? '' : String(g.target),
})

/** Form strings → goal input (kg or sessions). */
export const goalFromForm = form => ({
  type: form.type,
  target: num(form.target),
  ...(form.type === 'load' ? { exercise: form.exercise.trim() } : {}),
})

/** field → error code; empty object = valid. The form and the use case run the same check. */
export function validateGoal(g) {
  const errors = {}
  if (!GOAL_TYPES.includes(g.type)) errors.type = 'invalid'
  if (g.target == null) errors.target = 'required'
  else if (!(g.target > 0)) errors.target = 'positive'
  else if (g.type === 'weekly' && !Number.isInteger(g.target)) errors.target = 'whole'
  if (g.type === 'load' && !g.exercise) errors.exercise = 'required'
  return errors
}

/**
 * Where a goal stands today → { current: number | null (null = nothing recorded yet), progress 0..1, reached, remaining }.
 * weekly counts this week's entries; load takes the heaviest completed working set since the goal was set.
 */
export function goalProgress(goal, entries, today) {
  const from = goal.type === 'weekly' ? ymd(mondayOf(today)) : goal.startDate
  const list = entries.filter(e => e.date >= from && e.date <= ymd(today))
  let current = list.length
  if (goal.type === 'load') {
    const kg = list
      .flatMap(e => (e.exercises ?? []).filter(x => norm(x.name) === norm(goal.exercise)).flatMap(x => x.sets))
      .filter(s => s.completed && isWorking(s))
      .map(s => num(s.externalLoadKg) || 0)
    current = kg.length ? Math.max(...kg) : null
  }
  if (current == null) return { current, progress: 0, reached: false, remaining: goal.target }
  return {
    current,
    progress: Math.min(1, current / goal.target),
    reached: current >= goal.target,
    remaining: Math.max(0, goal.target - current),
  }
}

// ponytail: assert self-check (brief §6.11 examples); becomes a unit test when tests land.
{
  const today = new Date(2026, 2, 11) // a Wednesday
  const lift = (date, kg) => ({
    id: date,
    date,
    exercises: [
      {
        name: 'Bench Press',
        sets: [
          { externalLoadKg: kg, reps: 5, completed: true },
          { externalLoadKg: 200, reps: 1, completed: false },
          { externalLoadKg: 120, reps: 1, completed: true, type: 'warmup' },
        ],
      },
    ],
  })
  const entries = [lift('2026-03-01', 90), lift('2026-03-10', 95), lift('2026-02-01', 130)]
  const p = x => goalProgress({ startDate: '2026-03-01', ...x }, entries, today)
  if (p({ type: 'weekly', target: 4 }).current !== 1) fail('weekly counts this week only (Mon 9 → Wed 11)')
  const load = p({ type: 'load', target: 100, exercise: 'bench press' })
  if (load.current !== 95 || load.remaining !== 5) fail('load: heaviest completed working set since the start')
  if (p({ type: 'load', target: 100, exercise: 'Squat' }).current !== null) fail('load: nothing recorded')
  if (validateGoal(goalFromForm({ type: 'weekly', target: '3.5' })).target !== 'whole') fail('whole sessions')
  if (validateGoal(goalFromForm({ type: 'load', target: '100', exercise: ' ' })).exercise !== 'required')
    fail('load needs an exercise')
  if (exerciseGoal([{ type: 'load', exercise: 'Bench Press' }], 'bench press ') == null) fail('goal by exercise')
}
function fail(msg) {
  throw new Error(`goals: ${msg}`)
}
