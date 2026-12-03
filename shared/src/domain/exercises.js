// Exercise library rules (brief §6.6): search, picker tabs + filters, recents from history, custom exercises.
// A custom exercise is never mapped to an official event by its name: that link only exists in the catalog.
import { MODES } from 'shared/domain/session'

const norm = s =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** Exercise names from the journal, most recently done first (normalized, unique). */
export function recentExercises(history) {
  const seen = new Set()
  return [...history]
    .sort((a, b) => b.date.localeCompare(a.date) || (b.endedAt ?? 0) - (a.endedAt ?? 0))
    .flatMap(e => (e.exercises ?? []).map(x => norm(x.name)))
    .filter(n => !seen.has(n) && seen.add(n))
}

/** Every word of the query appears in the name, a synonym, the muscle or the equipment. */
export function matchesQuery(ex, query) {
  const hay = norm([ex.name, ...(ex.synonyms ?? []), ex.muscle, ex.equipment].join(' '))
  return norm(query)
    .split(' ')
    .every(w => hay.includes(w))
}

/**
 * Picker results. tab: all | recent | favorites | custom. filters: { sport, mode, muscle, equipment } (null = any).
 * Recent keeps history order; the rest is alphabetical.
 */
export function filterExercises(
  list,
  { query = '', tab = 'all', sport = null, mode = null, muscle = null, equipment = null } = {},
  recent = [],
) {
  const rank = new Map(recent.map((n, i) => [n, i]))
  const out = list.filter(
    ex =>
      (tab !== 'recent' || rank.has(norm(ex.name))) &&
      (tab !== 'favorites' || ex.favorite) &&
      (tab !== 'custom' || ex.custom) &&
      (!sport || ex.sport === sport) &&
      (!mode || ex.mode === mode) &&
      (!muscle || ex.muscle === muscle) &&
      (!equipment || ex.equipment === equipment) &&
      matchesQuery(ex, query),
  )
  return tab === 'recent'
    ? out.sort((a, b) => rank.get(norm(a.name)) - rank.get(norm(b.name)))
    : out.sort((a, b) => a.name.localeCompare(b.name))
}

/** Values available for each filter. */
export const facets = list => ({
  sports: [...new Set(list.map(e => e.sport).filter(Boolean))],
  modes: Object.keys(MODES).filter(m => list.some(e => e.mode === m)),
  muscles: [...new Set(list.map(e => e.muscle).filter(Boolean))].sort(),
  equipment: [...new Set(list.map(e => e.equipment).filter(Boolean))].sort(),
})

/** Existing exercise with the same name or synonym (asked before creating a duplicate). */
export const findDuplicate = (list, name, exceptId = null) =>
  list.find(e => e.id !== exceptId && [e.name, ...(e.synonyms ?? [])].some(n => norm(n) === norm(name))) ?? null

export const blankCustomExercise = () => ({ name: '', sport: 'strength', mode: 'loaded', muscle: '', equipment: '' })

/** Custom exercise → form, to edit it. Workouts already logged keep their own copy of name and type. */
export const customExerciseForm = e => ({
  id: e.id,
  name: e.name,
  sport: e.sport,
  mode: e.mode,
  muscle: e.muscle ?? '',
  equipment: e.equipment ?? '',
})

/** field → error code; empty = valid. Same check in the app (instant) and the api (trusted). */
export function validateCustomExercise(form) {
  const errors = {}
  if (!form.name?.trim()) errors.name = 'required'
  else if (form.name.trim().length > 60) errors.name = 'tooLong'
  if (!MODES[form.mode]) errors.mode = 'required'
  if (!form.sport) errors.sport = 'required'
  return errors
}

// ponytail: assert self-check; becomes a unit test when tests land.
{
  const list = [
    { name: 'Bench Press', synonyms: ['flat bench'], muscle: 'Pectorals', equipment: 'Barbell', mode: 'loaded' },
    { name: 'Plank', muscle: 'Abs', equipment: 'Body Weight', mode: 'timed', favorite: true },
    { name: 'My Curl', muscle: 'Biceps', equipment: 'Cable', mode: 'loaded', custom: true },
  ]
  const recent = recentExercises([
    { date: '2026-01-02', exercises: [{ name: 'plank' }] },
    { date: '2026-01-01', exercises: [{ name: 'Bench Press' }] },
  ])
  if (filterExercises(list, { query: 'flat' })[0]?.name !== 'Bench Press')
    throw new Error('exercises: synonym search broken')
  if (
    filterExercises(list, { tab: 'recent' }, recent)
      .map(e => e.name)
      .join() !== 'Plank,Bench Press'
  )
    throw new Error('exercises: recent order broken')
  if (filterExercises(list, { tab: 'custom' }).length !== 1 || !findDuplicate(list, 'flat-bench'))
    throw new Error('exercises: custom/duplicate broken')
  if (
    filterExercises(
      [
        { ...list[0], sport: 'strength' },
        { ...list[1], sport: 'yoga' },
      ],
      { sport: 'yoga' },
    ).length !== 1
  )
    throw new Error('exercises: sport filter broken')
}
