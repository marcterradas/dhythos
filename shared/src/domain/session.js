// Active workout rules (brief §6.3–6.7): the draft session, set validation, timers, finish summary.
// Pure: time comes in as `now` (epoch ms), ids are derived from it. Shared by the screens (instant feedback)
// and the use cases (validate again on finish).
import { ymd } from 'shared/domain/dates'

/** Set columns per measurement mode, in table order. Canonical units: kg, seconds, km. */
export const MODES = {
  loaded: ['externalLoadKg', 'reps', 'rpe'],
  weighted_bw: ['externalLoadKg', 'reps', 'rpe'], // added load on top of bodyweight
  bodyweight: ['reps', 'rpe'],
  assisted: ['assistanceKg', 'reps', 'rpe'],
  timed: ['durationSec', 'rpe'],
  distance: ['distanceKm', 'durationSec'],
}
// A completed set needs these > 0 (loaded also needs a load, 0 allowed: empty bar).
const REQUIRED = {
  loaded: ['reps'],
  weighted_bw: ['reps'],
  bodyweight: ['reps'],
  assisted: ['reps'],
  timed: ['durationSec'],
  distance: ['distanceKm'],
}
const FIELDS = ['externalLoadKg', 'assistanceKg', 'reps', 'rpe', 'durationSec', 'distanceKm']
export const REST_OPTIONS = [60, 90, 120, 180]
/** Kilogram field each mode loads (null = no load to adjust). */
export const LOAD_FIELD = { loaded: 'externalLoadKg', weighted_bw: 'externalLoadKg', assisted: 'assistanceKg' }
export const LOAD_STEP = 2.5
/** Warm-up sets are logged but never count for volume or records. */
export const isWorking = s => s.type !== 'warmup'

const ENDURANCE_SPORTS = ['running', 'cycling', 'swimming']

// ponytail: name keywords → mode. Upgrade: the exercise catalog carries `mode` (picker, §6.6).
/** @type {[import('shared/types').MeasureMode, string[]][]} */
const MODE_KEYS = [
  ['bodyweight', ['leg raise', 'push up', 'push-up']],
  ['weighted_bw', ['pull up', 'pull-up', 'chin up', 'dip']],
  ['timed', ['plank', 'hold', 'hang', 'stretch', 'pose', 'flow', 'openers', 'twists', 'cat / cow', 'min ']],
]
/** @returns {import('shared/types').MeasureMode} */
export function modeFor(name, sport = 'strength') {
  if (ENDURANCE_SPORTS.includes(sport)) return 'distance'
  const n = String(name).toLowerCase()
  const hit = MODE_KEYS.find(([, keys]) => keys.some(k => n.includes(k)))
  return hit ? hit[0] : sport === 'yoga' ? 'timed' : 'loaded'
}

/**
 * Estimated 1RM (Epley): the load itself for 1 rep, the estimate for 2–10 reps, 0 above (too inaccurate) or
 * without load/reps. Accepts form strings ('32,5'). Personal stats only, never Rankeds.
 */
export function e1rm(weightKg, reps) {
  const kg = num(weightKg)
  const r = num(reps)
  if (!(kg > 0) || !(r >= 1) || r > 10) return 0
  return r === 1 ? kg : kg * (1 + r / 30)
}

/** '' / null / undefined → null (not entered); '32,5' → 32.5; junk → NaN (caught by setErrors). */
export const num = v => (v === '' || v == null ? null : Number(String(v).replace(',', '.')))

/**
 * @param {string} id
 * @param {Partial<import('shared/types').SessionSet>} [p]
 * @returns {import('shared/types').SessionSet}
 */
export const blankSet = (id, p = {}) => ({
  id,
  type: 'working',
  target: null,
  completed: false,
  startedAt: null,
  completedAt: null,
  note: '',
  externalLoadKg: null,
  assistanceKg: null,
  reps: null,
  rpe: null,
  durationSec: null,
  distanceKm: null,
  ...p,
})

/** field → error code ('nan' | 'negative' | 'rpeRange' | 'wholeReps' | 'required') for one set; empty = valid to complete. */
export function setErrors(set, mode) {
  const errors = {}
  for (const f of MODES[mode]) {
    const v = num(set[f])
    if (v === null) continue
    if (!Number.isFinite(v)) errors[f] = 'nan'
    else if (v < 0) errors[f] = 'negative'
    else if (f === 'rpe' && (v < 1 || v > 10)) errors[f] = 'rpeRange'
    else if (f === 'reps' && !Number.isInteger(v)) errors[f] = 'wholeReps'
  }
  for (const f of REQUIRED[mode]) if (!errors[f] && !(num(set[f]) > 0)) errors[f] = 'required'
  if (mode === 'loaded' && !errors.externalLoadKg && num(set.externalLoadKg) === null)
    errors.externalLoadKg = 'required'
  return errors
}

/** Set with every field as number|null (what gets stored). */
const clean = s => ({ ...s, ...Object.fromEntries(FIELDS.map(f => [f, num(s[f])])) })

const norm = s =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** Most recent completed sets of this exercise in the journal history, by set index. */
export function previousSets(history, name) {
  const key = norm(name)
  const last = [...history]
    .filter(e => e.exercises?.some(x => norm(x.name) === key))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.endedAt ?? 0) - (a.endedAt ?? 0))[0]
  const ex = last?.exercises.find(x => norm(x.name) === key)
  return (ex?.sets ?? []).map(s => Object.fromEntries(FIELDS.map(f => [f, s[f] ?? null])))
}

/**
 * New draft session. `plan` = { title (the client names untitled ones), sport, templateId?, lines: [{ name, sets, reps, mode?, restSec? }] }.
 * Template targets are copied, never pre-filled as done values; Previous comes from history.
 */
export function startSession(plan, history, now) {
  const sport = plan.sport ?? 'strength'
  return {
    id: `w${now.toString(36)}`,
    title: plan.title,
    sport,
    date: ymd(new Date(now)),
    templateId: plan.templateId ?? null,
    startedAt: now,
    rest: null,
    restEndedAt: null,
    exercises: (plan.lines ?? []).map((l, i) =>
      newExercise(l.name, `${now}-${i}`, history, {
        mode: l.mode ?? modeFor(l.name, sport),
        count: Number(l.sets) || 1,
        target: l.reps && l.reps !== '—' ? String(l.reps) : null,
        restSec: l.restSec,
      }),
    ),
  }
}

export function newExercise(
  name,
  id,
  history,
  { mode = modeFor(name), count = 1, target = null, restSec = undefined } = {},
) {
  return {
    id,
    name,
    mode,
    note: '',
    restSec: restSec ?? (mode === 'distance' ? 0 : 120),
    previous: previousSets(history, name),
    sets: Array.from({ length: count }, (_, j) => blankSet(`${id}-${j}`, { target })),
  }
}

// ---- Progress, timers --------------------------------------------------------------------

export const exerciseDone = e => e.sets.length > 0 && e.sets.every(s => s.completed)

// Exercises are done in order: only the first unfinished one (and the finished ones before it) can be logged.
// -1 when every exercise is done.
export const currentExercise = session => session.exercises.findIndex(e => !exerciseDone(e))

export function progress(session) {
  const sets = session.exercises.flatMap(e => e.sets)
  const done = sets.filter(s => s.completed).length
  return { done, total: sets.length, pct: sets.length ? Math.round((done / sets.length) * 100) : 0 }
}

export const elapsedMs = (session, now) => Math.max(0, now - session.startedAt)

/** ms → "12:05" / "1:02:05" */
export function clock(ms) {
  const s = Math.max(0, Math.round(ms / 1000))
  const h = Math.floor(s / 3600)
  const mm = String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, '0')
  const ss = String(s % 60).padStart(2, '0')
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

/** Remaining rest in ms (0 = over). Only one rest timer exists: it lives on the session. */
export const restLeft = (rest, now) => (!rest ? 0 : (rest.leftMs ?? Math.max(0, rest.endsAt - now)))
export const startRest = (sec, now) => ({ endsAt: now + sec * 1000, leftMs: null })
export const shiftRest = (rest, sec, now) => {
  const left = Math.max(0, restLeft(rest, now) + sec * 1000)
  return rest.leftMs != null ? { endsAt: null, leftMs: left } : { endsAt: now + left, leftMs: null }
}
export const toggleRestPause = (rest, now) =>
  rest.leftMs != null ? { endsAt: now + rest.leftMs, leftMs: null } : { endsAt: null, leftMs: restLeft(rest, now) }

/** Close the rest timer. A rest that ran out ended when the timer hit zero, not when it was dismissed. */
export const endRest = (session, now) => ({
  ...session,
  rest: null,
  restEndedAt: session.rest?.endsAt ? Math.min(now, session.rest.endsAt) : now,
})

/** When the last set was ticked (the workout start before the first one). */
const lastDoneAt = session =>
  Math.max(session.startedAt, ...session.exercises.flatMap(e => e.sets.map(s => s.completedAt ?? 0)))

/**
 * When the athlete started the next set: the end of the rest after the last completed set, or that set's
 * completion when there was no rest (first set: the workout start). null = the rest timer is still running.
 */
export function setStart(session, now) {
  const prev = lastDoneAt(session)
  const { rest, restEndedAt } = session
  if (rest) return rest.leftMs == null && rest.endsAt <= now ? Math.max(prev, rest.endsAt) : null
  return Math.max(prev, restEndedAt ?? prev)
}

// ponytail: fixed guess when nothing was measured yet. Upgrade: per-exercise typical set time from history.
const DEFAULT_SET_MS = 30000

/**
 * Start of a set ticked while the rest timer was still running: rest and work can't be told apart, so the set is
 * assumed to have taken as long as the last measured set (same exercise first, else any; 30 s if none),
 * never more than the whole gap since the previous set.
 */
export function estimatedStart(session, ex, now) {
  const measured = sets => sets.filter(s => s.completed && s.startedAt != null && !s.startEstimated).at(-1)
  const ref = measured(ex.sets) ?? measured(session.exercises.flatMap(e => e.sets))
  const prev = lastDoneAt(session)
  return Math.max(prev, now - (ref ? ref.completedAt - ref.startedAt : DEFAULT_SET_MS))
}

/**
 * Per set, in ms: `work` = time spent on the set, `restBefore` = rest since the previous set of the exercise.
 * null = not done.
 */
export const setTimes = sets =>
  sets.map((s, i) => {
    const before = sets[i - 1]
    const start = s.startedAt ?? s.completedAt
    return {
      work: s.completed && s.startedAt != null ? s.completedAt - s.startedAt : null,
      restBefore:
        s.completed && before?.completed && start != null && before.completedAt != null && start >= before.completedAt
          ? start - before.completedAt
          : null,
    }
  })

/**
 * Complete / un-complete a set. Returns { session, errors }: completing an invalid set changes nothing.
 * Completing starts the exercise's rest timer (replacing any running one).
 */
export function toggleSet(session, exId, si, now) {
  const ex = session.exercises.find(e => e.id === exId)
  const set = ex.sets[si]
  if (!set.completed) {
    const errors = setErrors(set, ex.mode)
    if (Object.keys(errors).length) return { session, errors }
  }
  const start = setStart(session, now)
  const complete = s => ({
    ...s,
    completed: true,
    startedAt: start ?? estimatedStart(session, ex, now),
    startEstimated: start == null,
    completedAt: now,
  })
  const sets = ex.sets.map((s, i) =>
    i === si
      ? s.completed
        ? { ...s, completed: false, startedAt: null, startEstimated: false, completedAt: null }
        : complete(s)
      : s,
  )
  const rest = !set.completed && ex.restSec > 0 ? startRest(ex.restSec, now) : set.completed ? null : session.rest
  return {
    session: { ...session, rest, exercises: session.exercises.map(e => (e === ex ? { ...e, sets } : e)) },
    errors: {},
  }
}

/** New set copying the previous set's values, not completed (brief §6.4). */
export function addSet(ex, now) {
  const last = ex.sets.at(-1)
  const copy = last ? Object.fromEntries(FIELDS.map(f => [f, last[f]])) : {}
  return { ...ex, sets: [...ex.sets, blankSet(`${ex.id}-${now}`, { ...copy, target: last?.target ?? null })] }
}

/** Shift the load of every set not yet ticked by `delta` kg (never below 0). Empty loads start from 0. */
export function shiftLoad(ex, delta) {
  const f = LOAD_FIELD[ex.mode]
  if (!f) return ex
  const shift = v => Math.max(0, Math.round(((num(v) || 0) + delta) * 100) / 100)
  return { ...ex, sets: ex.sets.map(s => (s.completed ? s : { ...s, [f]: shift(s[f]) })) }
}

/** Warm-up ⇄ working. */
export const toggleWarmup = (ex, si) => ({
  ...ex,
  sets: ex.sets.map((s, i) => (i === si ? { ...s, type: isWorking(s) ? 'warmup' : 'working' } : s)),
})

/** Set labels as athletes write them: W for warm-ups, working sets numbered 1, 2, 3… */
export function setNumbers(sets) {
  let n = 0
  return sets.map(s => (isWorking(s) ? String(++n) : 'W'))
}

/**
 * Swap an exercise for another one: same number of sets, targets and rest, values cleared
 * (they meant something else). The caller confirms first when sets were already ticked.
 */
export function replaceExercise(ex, name, mode, history, now) {
  return newExercise(name, `${ex.id}r${now}`, history, {
    mode,
    count: Math.max(1, ex.sets.length),
    target: ex.sets[0]?.target ?? null,
    restSec: mode === 'distance' ? 0 : ex.restSec,
  })
}

// ---- Abandoned workouts ------------------------------------------------------------------

/** A gym workout idle this long was forgotten, not finished: it gets closed at its last ticked set. */
export const IDLE_LIMIT_MS = 6 * 3600 * 1000

/** Last sign of life: a ticked set, a closed rest, or any edit (`touchedAt`, stamped by the api on save). */
const lastActivity = session => Math.max(lastDoneAt(session), session.restEndedAt ?? 0, session.touchedAt ?? 0)

/**
 * Idle past the limit. Endurance workouts never are: a long run or ride is ticked only at the end, so hours
 * without activity are normal. They stay open until Finish or Discard.
 */
export const isAbandoned = (session, now) =>
  !ENDURANCE_SPORTS.includes(session.sport) &&
  !session.exercises.some(e => e.mode === 'distance') &&
  now - lastActivity(session) > IDLE_LIMIT_MS

/** When the workout really ended: now, or for an abandoned one its last ticked set (idle hours never count). */
export const endOf = (session, now) => (isAbandoned(session, now) ? lastDoneAt(session) : now)

// ---- Finish (brief §6.7) -----------------------------------------------------------------

/** External-load volume: Σ kg × reps of completed loaded / weighted sets. Timed, bodyweight, assisted add nothing. */
export const volumeKg = exercises =>
  exercises.reduce(
    (sum, ex) =>
      sum +
      (['loaded', 'weighted_bw'].includes(ex.mode)
        ? ex.sets
            .filter(s => s.completed && isWorking(s))
            .reduce((a, s) => a + (num(s.externalLoadKg) || 0) * (num(s.reps) || 0), 0)
        : 0),
    0,
  )

/** Best estimated 1RM (Epley, external load) among completed sets; 0 if none apply. */
const bestE1rm = ex =>
  ['loaded', 'weighted_bw'].includes(ex.mode)
    ? Math.max(0, ...ex.sets.filter(s => s.completed && isWorking(s)).map(s => e1rm(s.externalLoadKg, s.reps)))
    : 0

/** Exercises with their completed, valid sets only (what a finished workout stores). */
export const completedOnly = exercises =>
  exercises
    .map(ex => ({
      ...ex,
      sets: ex.sets.filter(s => s.completed && !Object.keys(setErrors(s, ex.mode)).length).map(clean),
    }))
    .filter(ex => ex.sets.length)

/**
 * Finish review: what was done, PRs vs history, comparison with the last session of the same template.
 * PR = best est. 1RM above every earlier one; no history → "first", never a PR.
 */
export function finishSummary(session, history, now) {
  const done = completedOnly(session.exercises)
  const { done: doneSets, total } = progress(session)
  const volume = volumeKg(done)
  const rows = done.map(ex => {
    const best = bestE1rm(ex)
    const past = history.flatMap(e => e.exercises ?? []).filter(x => norm(x.name) === norm(ex.name))
    const pastBest = Math.max(0, ...past.map(bestE1rm))
    return {
      name: ex.name,
      mode: ex.mode,
      sets: ex.sets.length,
      pr: best > 0 && pastBest > 0 && best > pastBest,
      first: !past.length,
    }
  })
  const prev = session.templateId
    ? [...history]
        .filter(e => e.templateId === session.templateId && e.exercises)
        .sort((a, b) => b.date.localeCompare(a.date))[0]
    : null
  return {
    rows,
    doneSets,
    totalSets: total,
    volumeKg: volume,
    durationMin: Math.round(elapsedMs(session, now) / 60000),
    prs: rows.filter(r => r.pr).map(r => r.name),
    previous: prev ? { date: prev.date, volumeKg: prev.volumeKg ?? volumeKg(prev.exercises) } : null,
  }
}

/**
 * Edit the sets of a finished workout (brief §6.8). Every set left must still be valid for its exercise;
 * exercises without sets are dropped. → { errors: { [setId]: { field: code } }, exercises, volumeKg }.
 * Same check in the screen and in the use case.
 */
export function editLoggedSets(exercises) {
  const errors = {}
  for (const ex of exercises)
    for (const s of ex.sets) {
      const e = setErrors(s, ex.mode)
      if (Object.keys(e).length) errors[s.id] = e
    }
  const kept = exercises
    .map(ex => ({ ...ex, sets: ex.sets.map(s => clean({ ...s, completed: true })) }))
    .filter(ex => ex.sets.length)
  return { errors, exercises: kept, volumeKg: Math.round(volumeKg(kept)) }
}

/**
 * Finished session → journal entry. id = session id, so saving twice can't create two workouts.
 * `untitled` = the client's (translated) name for a session whose title was cleared.
 * @param {{ satisfaction?: number | null, reflection?: string, untitled?: string }} [feedback]
 */
export function entryFromSession(session, feedback, now) {
  const { satisfaction = null, reflection = '', untitled = '' } = feedback ?? {}
  const exercises = completedOnly(session.exercises).map(({ previous, ...ex }) => ex)
  const volume = volumeKg(exercises)
  const rate = Number(satisfaction)
  return {
    id: session.id,
    date: session.date,
    sport: session.sport,
    title: session.title.trim() || untitled,
    durationMin: Math.max(1, Math.round(elapsedMs(session, now) / 60000)),
    ...(volume > 0 ? { volumeKg: Math.round(volume) } : {}),
    notes: String(reflection).trim(),
    source: 'live',
    templateId: session.templateId,
    startedAt: session.startedAt,
    endedAt: now,
    exercises,
    satisfaction: Number.isInteger(rate) && rate >= 1 && rate <= 5 ? rate : null,
  }
}

// ponytail: assert self-check (brief §6.13 acceptance numbers). Runs on import; cheap. Move to a test file when tests land.
{
  const ex = {
    mode: 'loaded',
    sets: [
      blankSet('a', { externalLoadKg: 80, reps: 5, completed: true }),
      blankSet('b', { externalLoadKg: '85', reps: '3', completed: true }),
      blankSet('c', { externalLoadKg: 90, reps: 3, completed: false }),
    ],
  }
  const hold = { mode: 'timed', sets: [blankSet('d', { durationSec: 60, completed: true })] }
  if (volumeKg([ex, hold]) !== 655) throw new Error('session: volume convention broken')
  const warm = {
    ...ex,
    sets: [blankSet('w', { type: 'warmup', externalLoadKg: 40, reps: 5, completed: true }), ...ex.sets],
  }
  if (volumeKg([warm]) !== 655 || setNumbers(warm.sets).join() !== 'W,1,2,3')
    throw new Error('session: warm-ups must not count')
  const up = shiftLoad(ex, 2.5).sets
  if (up[0].externalLoadKg !== 80 || up[2].externalLoadKg !== 92.5 || shiftLoad(ex, -100).sets[2].externalLoadKg !== 0)
    throw new Error('session: load shift broken')
  if (!editLoggedSets([{ mode: 'loaded', sets: [blankSet('x', { reps: 5 })] }]).errors.x)
    throw new Error('session: edited sets must be re-validated')
  if (
    !setErrors(blankSet('e'), 'loaded').reps ||
    setErrors(blankSet('f', { reps: 5, externalLoadKg: 0 }), 'loaded').reps
  )
    throw new Error('session: set validation broken')
  const s0 = {
    startedAt: 0,
    rest: null,
    restEndedAt: null,
    exercises: [{ id: 'x', mode: 'bodyweight', restSec: 60, sets: [] }],
  }
  const one = {
    ...s0,
    exercises: [
      { ...s0.exercises[0], sets: [blankSet('g', { completed: true, startedAt: 20000, completedAt: 30000 })] },
    ],
  }
  const resting = { ...one, rest: startRest(60, 30000) }
  if (setStart(one, 40000) !== 30000 || setStart(resting, 50000) !== null || setStart(resting, 95000) !== 90000)
    throw new Error('session: set start broken')
  if (setStart(endRest(resting, 70000), 80000) !== 70000 || setStart(endRest(resting, 99000), 99000) !== 90000)
    throw new Error('session: ending the rest broken')
  const early = toggleSet(
    {
      ...resting,
      exercises: [{ ...resting.exercises[0], sets: [...resting.exercises[0].sets, blankSet('k', { reps: 5 })] }],
    },
    'x',
    1,
    50000,
  )
  const est = setTimes(early.session.exercises[0].sets)[1]
  if (est.work !== 10000 || est.restBefore !== 10000)
    throw new Error('session: a set ticked during the rest must get estimated set + rest times')
  const lift = { ...one, sport: 'strength', restEndedAt: 40000 }
  const run = { ...lift, sport: 'running' }
  if (isAbandoned(lift, 40000 + IDLE_LIMIT_MS) || !isAbandoned(lift, 40001 + IDLE_LIMIT_MS))
    throw new Error('session: idle limit broken')
  if (isAbandoned(run, 1e12) || endOf(lift, 1e12) !== 30000 || endOf(lift, 50000) !== 50000)
    throw new Error('session: endurance must never expire, abandoned ends at the last set')
  const times = setTimes([
    blankSet('h', { completed: true, startedAt: 0, completedAt: 30000 }),
    blankSet('i', { completed: true, startedAt: 90000, completedAt: 120000 }),
    blankSet('j', { completed: true, startedAt: null, completedAt: 200000 }),
  ])
  if (times.map(x => [x.work, x.restBefore].join()).join('|') !== '30000,|30000,60000|,80000')
    throw new Error('session: set times broken')
}
