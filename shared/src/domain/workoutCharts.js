// Completed-workout charts (brief §6.8): volume by exercise, vs previous equivalent session, % of personal best.
// Pure functions over journal entries (entries carry completed sets only, see domain/session).
import { num } from 'shared/domain/session'

const LOADED = ['loaded', 'weighted_bw']
const norm = s =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
const round1 = n => Math.round(n * 10) / 10

/** External-load volume of one exercise: Σ kg × reps. */
const exVolume = ex => ex.sets.reduce((a, s) => a + (num(s.externalLoadKg) || 0) * (num(s.reps) || 0), 0)

/**
 * Epley estimate on external load: actual load for 1 rep, estimate for 2–10 reps, nothing above
 * (too inaccurate). Estimates are never competition marks.
 */
export function estimate1rm(load, reps) {
  const kg = num(load),
    r = num(reps)
  if (!(kg > 0) || !(r >= 1) || r > 10) return null
  return r === 1 ? kg : kg * (1 + r / 30)
}

/** Performance of one exercise in one session: best est. 1RM (kg) or longest hold (s); null = not comparable. */
function performance(ex) {
  if (LOADED.includes(ex.mode)) {
    const best = Math.max(0, ...ex.sets.map(s => estimate1rm(s.externalLoadKg, s.reps) ?? 0))
    return best > 0 ? { value: best, unit: 'kg', metric: 'e1rm' } : null
  }
  if (ex.mode === 'timed') {
    const best = Math.max(0, ...ex.sets.map(s => num(s.durationSec) || 0))
    return best > 0 ? { value: best, unit: 's', metric: 'hold' } : null
  }
  return null
}

/** Entries completed before `entry` (date, then end time), newest first. */
const earlier = (history, entry) =>
  history
    .filter(
      e =>
        e.id !== entry.id &&
        e.exercises?.length &&
        (e.date < entry.date || (e.date === entry.date && (e.endedAt ?? 0) < (entry.endedAt ?? 0))),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || (b.endedAt ?? 0) - (a.endedAt ?? 0))

/**
 * Chart 1. Loaded exercises as kg bars; bodyweight reps and timed/distance listed apart,
 * never as zero-height bars next to loaded ones.
 */
export function volumeByExercise(entry) {
  const exs = entry.exercises ?? []
  const loaded = exs
    .filter(e => LOADED.includes(e.mode))
    .map(e => ({ name: e.name, value: exVolume(e) }))
    .filter(r => r.value > 0)
  const max = Math.max(0, ...loaded.map(r => r.value))
  return {
    bars: loaded.map(r => ({ ...r, pct: r.value / max })),
    reps: exs
      .filter(e => ['bodyweight', 'assisted'].includes(e.mode) || (LOADED.includes(e.mode) && !exVolume(e)))
      .map(e => ({ name: e.name, value: e.sets.reduce((a, s) => a + (num(s.reps) || 0), 0) })),
    other: exs.filter(e => ['timed', 'distance'].includes(e.mode)).map(e => e.name),
  }
}

/**
 * Chart 2. Previous = last earlier session of the same template; without one, each exercise is matched
 * to its own last earlier occurrence. Metric: external-load volume. Previous 0/missing → no %.
 */
export function comparison(entry, history) {
  const before = earlier(history, entry)
  const same = entry.templateId ? before.find(e => e.templateId === entry.templateId) : null
  const rows = (entry.exercises ?? [])
    .filter(e => LOADED.includes(e.mode) && exVolume(e) > 0)
    .map(ex => {
      const src = same ?? before.find(e => e.exercises.some(x => norm(x.name) === norm(ex.name)))
      const prev = src?.exercises.find(x => norm(x.name) === norm(ex.name))
      const current = exVolume(ex)
      const previous = prev ? exVolume(prev) : null
      return {
        name: ex.name,
        current,
        previous,
        previousDate: prev ? src.date : null,
        delta: previous == null ? null : current - previous,
        pct: previous ? Math.round(((current - previous) / previous) * 100) : null,
      }
    })
  const max = Math.max(0, ...rows.flatMap(r => [r.current, r.previous ?? 0]))
  return {
    basis: same ? 'template' : 'exercise',
    previousDate: same?.date ?? null,
    rows: rows.map(r => ({ ...r, currentPct: r.current / max, previousPct: (r.previous ?? 0) / max })),
  }
}

/**
 * Chart 3. Session best vs best ever (this session included, so a new record reads 100%).
 * No earlier record → first: never a fake 0% or 100%.
 */
export function percentOfBest(entry, history) {
  const before = earlier(history, entry)
  return (entry.exercises ?? [])
    .map(ex => {
      const cur = performance(ex)
      if (!cur) return { name: ex.name, status: 'na' }
      const past = before
        .flatMap(e => e.exercises)
        .filter(x => norm(x.name) === norm(ex.name) && x.mode === ex.mode)
        .map(performance)
        .filter(Boolean)
      if (!past.length) return { name: ex.name, status: 'first', ...cur, value: round1(cur.value) }
      const pastBest = Math.max(...past.map(p => p.value))
      const best = Math.max(pastBest, cur.value)
      return {
        name: ex.name,
        status: cur.value > pastBest ? 'pr' : 'ok',
        ...cur,
        value: round1(cur.value),
        best: round1(best),
        pct: Math.round((cur.value / best) * 100),
      }
    })
    .filter(r => r.status !== 'na')
}

// ponytail: assert self-check; becomes a unit test when tests land.
{
  const set = (kg, reps) => ({ externalLoadKg: kg, reps })
  const old = {
    id: 'a',
    date: '2026-01-01',
    templateId: 't',
    exercises: [{ name: 'Bench', mode: 'loaded', sets: [set(100, 5)] }],
  }
  const now = {
    id: 'b',
    date: '2026-01-08',
    templateId: 't',
    exercises: [
      { name: 'Bench', mode: 'loaded', sets: [set(80, 5), set(85, 3)] },
      { name: 'Squat', mode: 'loaded', sets: [set(100, 5)] },
    ],
  }
  const c = comparison(now, [old, now])
  const p = percentOfBest(now, [old, now])
  if (c.basis !== 'template' || c.rows[0].current !== 655 || c.rows[0].delta !== 155 || c.rows[1].previous !== null)
    throw new Error('workoutCharts: comparison broken')
  if (p[0].pct !== 80 || p[1].status !== 'first' || estimate1rm(100, 12) !== null)
    throw new Error('workoutCharts: % of best broken')
}
