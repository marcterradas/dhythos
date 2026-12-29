// Achievements are derived, never stored: every one reads a number the app already tracks
// and compares it to a ladder of goals. Add a rung, not a migration.
import { streakDays } from 'shared/domain/journal'
import { e1rm, isWorking, num } from 'shared/domain/session'
import { TIERS } from 'shared/domain/rankeds'

const norm = s =>
  String(s || '')
    .toLowerCase()
    .replace(/[_-]+/g, ' ')

// Share of bodyweight a bodyweight move lifts, so a pull-up 1RM counts the athlete too (personal stat only).
const LEVERAGE = { 'pull up': 1, 'chin up': 1, 'muscle up': 1.3, dip: 0.95, 'push up': 0.64 }
const loadOf = (set, bodyweightKg) => {
  const key = Object.keys(LEVERAGE).find(k => norm(set.exercise).includes(k))
  return (key ? (bodyweightKg || 0) * LEVERAGE[key] : 0) + (set.weightKg || 0)
}

/** Best estimated 1RM among the sets whose exercise name matches `key`. */
function bestLift(sets, key, bodyweightKg) {
  return (sets || [])
    .filter(s => norm(s.exercise).includes(key))
    .reduce((max, s) => Math.max(max, e1rm(loadOf(s, bodyweightKg), s.reps)), 0)
}

// value: read from the stats bundle. goals: the ladder, ascending. unit: appended to the goal in the label.
const LADDERS = [
  {
    id: 'workouts',
    icon: 'checkmark-circle-outline',
    title: 'workouts',
    group: 'Consistency',
    goals: [10, 50, 100, 500, 1000],
    value: s => s.workouts,
  },
  {
    id: 'streak',
    icon: 'flame-outline',
    title: 'day streak',
    group: 'Consistency',
    goals: [7, 30, 100, 365],
    value: s => s.streakDays,
  },
  {
    id: 'sports',
    icon: 'color-palette-outline',
    title: 'sports logged',
    group: 'Consistency',
    goals: [2, 3, 5],
    value: s => s.sports,
  },

  {
    id: 'bench',
    icon: 'barbell-outline',
    title: 'bench press',
    unit: ' kg',
    group: 'Strength',
    goals: [60, 80, 100, 140],
    value: s => bestLift(s.sets, 'bench', s.bodyweightKg),
  },
  {
    id: 'squat',
    icon: 'barbell-outline',
    title: 'squat',
    unit: ' kg',
    group: 'Strength',
    goals: [80, 120, 160, 200],
    value: s => bestLift(s.sets, 'squat', s.bodyweightKg),
  },
  {
    id: 'deadlift',
    icon: 'barbell-outline',
    title: 'deadlift',
    unit: ' kg',
    group: 'Strength',
    goals: [100, 140, 180, 220],
    value: s => bestLift(s.sets, 'deadlift', s.bodyweightKg),
  },
  {
    id: 'pullup',
    icon: 'body-outline',
    title: 'pull-up (bodyweight in)',
    unit: ' kg',
    group: 'Strength',
    goals: [70, 90, 110, 140],
    value: s => bestLift(s.sets, 'pull up', s.bodyweightKg),
  },

  {
    id: 'run',
    icon: 'footsteps-outline',
    title: 'in one run',
    unit: ' km',
    group: 'Endurance',
    goals: [5, 10, 21.1, 42.2],
    names: [null, null, 'Half marathon', 'Marathon'],
    value: s => s.longestRunKm,
    decimals: 1,
  },
  {
    id: 'ride',
    icon: 'bicycle-outline',
    title: 'in one ride',
    unit: ' km',
    group: 'Endurance',
    goals: [20, 50, 100, 160],
    names: [null, null, 'Century ride (100 km)', null],
    value: s => s.longestRideKm,
    decimals: 1,
  },

  // Rankeds tier (index in TIERS) of the best event; -1 = unranked. Marks come from the Journal (§7.11).
  {
    id: 'rank',
    icon: 'diamond-outline',
    title: 'Rankeds tier',
    group: 'Rank',
    goals: ['gold', 'diamond', 'titan'].map(id => TIERS.findIndex(t => t.id === id)),
    names: ['Gold in a Rankeds event', 'Diamond in a Rankeds event', 'Titan in a Rankeds event'],
    value: s => s.bestTier,
    hideValue: true,
  },

  {
    id: 'followers',
    icon: 'people-outline',
    title: 'followers',
    group: 'Community',
    goals: [50, 250, 1000],
    value: s => s.followers,
  },
]

/** Where a value sits on a ladder: how many rungs cleared, and how far to the next one. */
export function progressOf(value, goals) {
  const v = Math.max(0, value || 0)
  const level = goals.filter(g => v >= g).length
  const goal = goals[Math.min(level, goals.length - 1)]
  const done = level === goals.length
  const from = level ? goals[level - 1] : 0
  return { level, goal, done, next: done ? null : goal, progress: done ? 1 : (v - from) / (goal - from) }
}

const fmt = (n, d = 0) => Number(n).toFixed(d).replace(/\.0$/, '')

const longest = (entries, sport) =>
  entries.reduce((m, e) => (e.sport === sport ? Math.max(m, e.distanceKm || 0) : m), 0)

/** Every completed working set with a load or reps, as the strength ladders read them. */
const liftsOf = entries =>
  entries.flatMap(e =>
    (e.exercises ?? [])
      .filter(ex => ['loaded', 'weighted_bw', 'bodyweight'].includes(ex.mode))
      .flatMap(ex =>
        ex.sets
          .filter(s => s.completed && isWorking(s))
          .map(s => ({ exercise: ex.name, weightKg: num(s.externalLoadKg) || 0, reps: num(s.reps) || 0 })),
      ),
  )

/** The stats bundle every achievement reads, derived from the Journal. Everything else in the app feeds this one shape. */
export function achievementStats({ user, entries = [], bestTier = -1, today = new Date() }) {
  return {
    workouts: entries.length,
    streakDays: streakDays(entries, today),
    followers: user.stats.followers,
    sports: new Set(entries.map(e => e.sport)).size,
    longestRunKm: longest(entries, 'running'),
    longestRideKm: longest(entries, 'cycling'),
    sets: liftsOf(entries),
    bodyweightKg: user.weightKg,
    bestTier,
  }
}

/** Every achievement with its live progress, hardest-earned first when earned, closest first when not. */
export function achievementsFrom(stats) {
  return LADDERS.map(def => {
    const value = def.value(stats)
    const p = progressOf(value, def.goals)
    const idx = Math.min(p.level, def.goals.length - 1)
    const shown = p.done ? def.goals[def.goals.length - 1] : def.goals[idx]
    // The rung you are working on vs the last one you cleared — badges must show the latter.
    const rung = i => def.names?.[i] ?? `${fmt(def.goals[i], def.decimals)}${def.unit ?? ''} ${def.title}`
    return {
      ...def,
      value,
      ...p,
      // "100 kg bench press", or a named rung like "Marathon"
      label: rung(p.done ? def.goals.length - 1 : idx),
      earnedLabel: p.level ? rung(p.level - 1) : null,
      valueLabel: def.hideValue
        ? `${p.level} / ${def.goals.length}`
        : `${fmt(value, def.decimals)}${def.unit ?? ''} / ${fmt(shown, def.decimals)}${def.unit ?? ''}`,
      earned: p.level > 0,
      levels: def.goals.length,
    }
  })
}

// Other athletes only expose a few numbers (a board row, a feed author). Everything unknown reads
// as zero, so their locked ladders drop out and only what they actually earned shows.
const EMPTY = {
  workouts: 0,
  streakDays: 0,
  followers: 0,
  sports: 0,
  longestRunKm: 0,
  longestRideKm: 0,
  sets: [],
  bodyweightKg: 0,
  bestTier: -1,
}

const hardestFirst = (a, b) => b.level - a.level || b.progress - a.progress

/** Most achievements a profile shows, and most it can pin. */
export const PIN_MAX = 3

/** Pin or unpin an achievement. A full set stays as it is: unpin one first. */
export function togglePin(pins = [], id) {
  if (pins.includes(id)) return pins.filter(x => x !== id)
  return pins.length < PIN_MAX ? [...pins, id] : pins
}

/** Profile highlights: the earned pins in pin order; with none pinned, the hardest earned. */
export function highlightsOf(achievements, pins = []) {
  const earned = achievements.filter(a => a.earned)
  const pinned = pins.map(id => earned.find(a => a.id === id)).filter(Boolean)
  return (pinned.length ? pinned : [...earned].sort(hardestFirst)).slice(0, PIN_MAX)
}

/** Best few achievements a person has actually earned, hardest first. */
export function topAchievements(person, n = 3) {
  if (!person) return []
  return achievementsFrom({
    ...EMPTY,
    workouts: person.workouts ?? 0,
    streakDays: person.streak ?? 0,
    followers: person.stats?.followers ?? 0,
    bodyweightKg: person.bodyweightKg ?? person.weightKg ?? 0,
    bestTier: person.bestTier ?? -1,
  })
    .filter(a => a.earned)
    .sort(hardestFirst)
    .slice(0, n)
}
