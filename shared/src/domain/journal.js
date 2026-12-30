// Journal rules: pure functions over plain entry objects. No React, no IO, no '@/' alias
// (relative imports only), so any test runner can import this file directly.
import { addDays, isYmd, mondayOf, parseYmd, ymd } from 'shared/domain/dates'
import { WEEKDAYS } from 'shared/domain/catalog'
import { plannedOn } from 'shared/domain/plan'
import { isWorking } from 'shared/domain/session'

/**
 * @typedef {{ id: string, date: string, sport: string, title: string, durationMin?: number,
 *   distanceKm?: number, volumeKg?: number, mood?: string, rpe?: number, notes?: string }} Entry
 */

const DISTANCE_SPORTS = ['running', 'cycling', 'swimming']

export const sortByDateDesc = entries => [...entries].sort((a, b) => b.date.localeCompare(a.date))

export const totals = entries => ({
  sessions: entries.length,
  minutes: entries.reduce((a, e) => a + (e.durationMin || 0), 0),
  km: entries.reduce((a, e) => a + (e.distanceKm || 0), 0),
})

/** Days in a row with a session, ending today or yesterday (today isn't lost until it's over). */
export function streakDays(entries, today) {
  const days = new Set(entries.map(e => e.date))
  let day = days.has(ymd(today)) ? today : addDays(today, -1)
  let n = 0
  for (; days.has(ymd(day)); day = addDays(day, -1)) n++
  return n
}

/** "45 min · 8 km · 4,200 kg" */
export const entryMeta = e =>
  [
    e.durationMin && `${e.durationMin} min`,
    e.distanceKm && `${e.distanceKm} km`,
    e.volumeKg && `${e.volumeKg.toLocaleString()} kg`,
  ]
    .filter(Boolean)
    .join(' · ')

/** Weekday id ('mon'…'sun') of a date, the key of the weekly plan. */
export const weekdayId = d => WEEKDAYS[(d.getDay() + 6) % 7].id

/**
 * One calendar day (brief §6.1): completed entries + the routines the plan puts on it (domain/plan).
 * Plans show for today and future only: a past plan not done is history, not a failure.
 * A planned routine done that day (entry.templateId) shows once, as completed. rest = nothing planned, nothing done.
 * `schedule` = { plan, routines }, or null when unknown.
 */
export function dayInfo(date, entries, schedule, todayKey) {
  const key = ymd(date)
  const done = entries.filter(e => e.date === key)
  const upcoming = key >= todayKey && schedule
  const planned = upcoming ? plannedOn(schedule.plan, schedule.routines, key) : []
  const missed =
    !upcoming && schedule
      ? plannedOn(schedule.plan, schedule.routines, key).filter(r => !done.some(e => e.templateId === r.id))
      : []
  return {
    key,
    day: date.getDate(),
    isToday: key === todayKey,
    isFuture: key > todayKey,
    entries: done,
    planned: planned.filter(r => !done.some(e => e.templateId === r.id)),
    rest: !!upcoming && !planned.length && !done.length,
    /** Past planned routines that weren't done. Never shown on the calendar (no guilt), only offered to move or skip. */
    missed,
  }
}

/**
 * Calendar around `anchor`: view 'week' (Mon→Sun) or 'month' (blanks pad to full weeks).
 * Returns weekday headers, rows of days, and totals of the completed sessions in range.
 */
export function calendar(entries, schedule, anchor, today, view = 'month') {
  const todayKey = ymd(today)
  let days, cells
  if (view === 'week') {
    const monday = mondayOf(anchor)
    days = Array.from({ length: 7 }, (_, i) => dayInfo(addDays(monday, i), entries, schedule, todayKey))
    cells = days
  } else {
    const year = anchor.getFullYear(),
      m = anchor.getMonth()
    const offset = (new Date(year, m, 1).getDay() + 6) % 7
    days = Array.from({ length: new Date(year, m + 1, 0).getDate() }, (_, i) =>
      dayInfo(new Date(year, m, i + 1), entries, schedule, todayKey),
    )
    cells = [...Array.from({ length: offset }, (_, i) => ({ blank: true, key: `b${i}` })), ...days]
    while (cells.length % 7) cells.push({ blank: true, key: `t${cells.length}` })
  }
  return {
    weekdays: WEEKDAYS.map(d => d.id),
    weeks: Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7)),
    summary: totals(days.flatMap(d => d.entries)),
  }
}

/** Shift the calendar anchor by one week or one month. */
export const shiftAnchor = (anchor, view, delta) =>
  view === 'week' ? addDays(anchor, delta * 7) : new Date(anchor.getFullYear(), anchor.getMonth() + delta, 1)

/** First/last/best of a progress series, for the exercise progress chart. */
export function trend(points) {
  const values = points.map(p => p.value)
  const min = Math.min(...values),
    max = Math.max(...values)
  const diff = Math.round((values.at(-1) - values[0]) * 10) / 10
  return { min, max, span: max - min || 1, diff, pct: Math.round((diff / values[0]) * 100) }
}

// ---- New entry form ---------------------------------------------------------------------

export const needsDistance = sport => DISTANCE_SPORTS.includes(sport)
export const needsVolume = sport => sport === 'strength'

/** The two workout types a post can share: cardio (distance sports) or strength (everything else). */
export const workoutKind = sport => (DISTANCE_SPORTS.includes(sport) ? 'cardio' : 'strength')

const repsOf = (s, mode) =>
  mode === 'timed'
    ? s.durationSec && `${s.durationSec}s`
    : mode === 'distance'
      ? s.distanceKm && `${s.distanceKm} km`
      : s.reps

/** A logged exercise as one table row: working sets, reps (or a range), heaviest load, rest between sets. */
export function exerciseRow(ex) {
  const sets = ex.sets.filter(isWorking)
  const reps = [...new Set(sets.map(s => repsOf(s, ex.mode)).filter(v => v != null && v !== ''))]
  const nums = reps.map(Number)
  const range = nums.every(Number.isFinite) && reps.length > 1 ? `${Math.min(...nums)}-${Math.max(...nums)}` : reps[0]
  return {
    name: ex.name,
    sets: sets.length,
    reps: range ?? '—',
    weightKg: Math.max(0, ...sets.map(s => s.externalLoadKg || 0)) || null,
    restSec: ex.restSec,
  }
}

/** 49 → "49m", 142 → "2h 22m". */
export const formatMinutes = min =>
  min >= 60 ? `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m` : `${min}m`

export const blankEntryForm = date => ({
  date,
  sport: 'strength',
  title: '',
  durationMin: '45',
  distanceKm: '',
  volumeKg: '',
  mood: 'focused',
  rpe: 7,
  notes: '',
})

/** field → error code ('required' | 'format' | 'future'); empty object = valid. A future date can be planned, not logged as done. */
export function validateEntryForm(form, todayKey) {
  const errors = {}
  if (!form.title.trim()) errors.title = 'required'
  if (!isYmd(form.date) || isNaN(parseYmd(form.date))) errors.date = 'format'
  else if (form.date > todayKey) errors.date = 'future'
  return errors
}

/** Form strings → Entry (without id: the repository assigns it). */
export function entryFromForm(form) {
  return {
    date: form.date,
    sport: form.sport,
    title: form.title.trim(),
    durationMin: Number(form.durationMin) || 0,
    ...(needsDistance(form.sport) && form.distanceKm ? { distanceKm: Number(form.distanceKm) } : {}),
    ...(needsVolume(form.sport) && form.volumeKg ? { volumeKg: Number(form.volumeKg) } : {}),
    mood: form.mood,
    rpe: form.rpe,
    notes: form.notes.trim(),
    source: 'manual',
  }
}

/** Everything the Journal screen derives from the raw entries, for a given day. */
export function journalOverview(entries, today) {
  return { todayKey: ymd(today), entries: sortByDateDesc(entries) }
}

/** Sports present in the history, for the filter chips. */
export const sportsIn = entries => [...new Set(entries.map(e => e.sport))]
