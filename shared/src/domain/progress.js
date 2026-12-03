// Progress tab (brief §6.10): long-term numbers computed from completed Journal entries, filtered by period and sport.
import { addDays, parseYmd, ymd } from 'shared/domain/dates'
import { totals } from 'shared/domain/journal'
import { e1rm, isWorking, num } from 'shared/domain/session'

/** Period id → length in days (null = all time). */
export const PERIODS = { '30d': 30, '3m': 91, '1y': 365, all: null }

const LOADED = ['loaded', 'weighted_bw']
const norm = s =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** Date bounds (Ymd, inclusive) of a period ending today, and of the same-length period just before it. */
export function periodRange(period, today) {
  const days = PERIODS[period]
  if (days == null) return { from: null, to: ymd(today), prevFrom: null, prevTo: null }
  return {
    from: ymd(addDays(today, -(days - 1))),
    to: ymd(today),
    prevFrom: ymd(addDays(today, -(2 * days - 1))),
    prevTo: ymd(addDays(today, -days)),
  }
}

const between = (e, from, to) => (!from || e.date >= from) && e.date <= to

/** Entries of one sport (null = every sport) inside a date range. */
const pick = (entries, sport, from, to) => entries.filter(e => (!sport || e.sport === sport) && between(e, from, to))

const sum = list => ({ ...totals(list), volumeKg: list.reduce((a, e) => a + (e.volumeKg || 0), 0) })

/**
 * Totals of the period and of the period before it (null for all time, nothing to compare).
 * filter: { period, sport } → { current: { sessions, minutes, km, volumeKg }, previous | null }
 */
export function periodStats(entries, { period, sport }, today) {
  const r = periodRange(period, today)
  return {
    current: sum(pick(entries, sport, r.from, r.to)),
    previous: r.prevFrom ? sum(pick(entries, sport, r.prevFrom, r.prevTo)) : null,
  }
}

/** current vs previous: { diff, pct } with pct null when there was nothing before (never divide by zero). */
export function change(current, previous) {
  if (previous == null) return null
  const diff = Math.round((current - previous) * 10) / 10
  return { diff, pct: previous > 0 ? Math.round((diff / previous) * 100) : null }
}

/**
 * One trend per loaded exercise in the period, most trained first. A point per session: the heaviest working set
 * actually lifted (what a weight goal means), with the best estimated 1RM (Epley, 1–10 reps, never a competition
 * mark) alongside, so the two are never confused.
 * → [{ id, name, unit: 'kg', points: [{ date, value, topReps, e1rm, entryId }] }]
 */
export function exerciseSeries(entries, { period, sport }, today) {
  if (sport && sport !== 'strength') return []
  const r = periodRange(period, today)
  const byName = new Map()
  for (const e of pick(entries, null, r.from, r.to).sort((a, b) => a.date.localeCompare(b.date)))
    for (const ex of e.exercises ?? []) {
      if (!LOADED.includes(ex.mode)) continue
      const sets = ex.sets.filter(s => s.completed && isWorking(s))
      const top = sets.reduce((best, s) => (num(s.externalLoadKg) > num(best.externalLoadKg) ? s : best), sets[0])
      if (!(num(top?.externalLoadKg) > 0)) continue
      const key = norm(ex.name)
      if (!byName.has(key)) byName.set(key, { id: key, name: ex.name, unit: 'kg', points: [] })
      byName.get(key).points.push({
        date: e.date,
        value: num(top.externalLoadKg),
        topReps: num(top.reps),
        e1rm: Math.round(Math.max(0, ...sets.map(s => e1rm(s.externalLoadKg, s.reps))) * 2) / 2,
        entryId: e.id,
      })
    }
  return [...byName.values()].sort((a, b) => b.points.length - a.points.length)
}

const STEPS = [1, 2.5, 5, 10, 20, 25, 50, 100, 200]

/**
 * Chart scale with round reference lines (10 kg, 20 kg…): the smallest round step that covers every value in at
 * most `maxTicks` lines. Starts one step below the lowest value so no bar has zero height; never below 0.
 * → { from, to, ticks: [from, …, to] }
 */
export function niceAxis(values, maxTicks = 5) {
  const lo = Math.min(...values)
  const hi = Math.max(...values)
  for (const step of STEPS) {
    let from = Math.floor(lo / step) * step
    if (from === lo && from > 0) from -= step
    const to = Math.max(from + step, Math.ceil(hi / step) * step)
    const n = Math.round((to - from) / step)
    if (n + 1 <= maxTicks || step === STEPS.at(-1))
      return { from, to, ticks: Array.from({ length: n + 1 }, (_, i) => from + i * step) }
  }
}

// ponytail: assert self-check (brief §6.13 "period filter changes actual chart data"); becomes a unit test.
{
  const today = parseYmd('2026-03-31')
  const set = (kg, reps) => ({ externalLoadKg: kg, reps, completed: true })
  const bench = (date, kg) => ({
    id: date,
    date,
    sport: 'strength',
    durationMin: 60,
    volumeKg: kg * 5,
    exercises: [{ name: 'Bench Press', mode: 'loaded', sets: [set(kg, 5), set(kg + 10, 12)] }],
  })
  const list = [
    bench('2026-03-30', 100),
    bench('2026-02-20', 90),
    { id: 'r', date: '2026-03-01', sport: 'running', durationMin: 30, distanceKm: 5 },
  ]
  const s = periodStats(list, { period: '30d', sport: null }, today)
  if (s.current.sessions !== 1 || s.previous.sessions !== 2 || s.current.volumeKg !== 500)
    throw new Error('progress: period bounds')
  const series = exerciseSeries(list, { period: '3m', sport: null }, today)
  if (series[0].points.length !== 2 || series[0].points[1].value !== 110 || series[0].points[1].e1rm !== 116.5)
    throw new Error('progress: the bar is the heaviest set lifted; a 12-rep set is no 1RM estimate')
  if (exerciseSeries(list, { period: '3m', sport: 'running' }, today).length) throw new Error('progress: sport filter')
  if (niceAxis([90, 100, 110]).ticks.join() !== '80,90,100,110' || niceAxis([15, 50]).ticks.join() !== '10,20,30,40,50')
    throw new Error('progress: chart axis')
  if (change(5, 0).pct !== null || change(5, null) !== null || change(6, 4).pct !== 50)
    throw new Error('progress: change')
}
