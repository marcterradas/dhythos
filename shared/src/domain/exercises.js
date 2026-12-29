// Exercise library rules (brief §6.6): search, picker tabs + filters, recents from history.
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
 * Picker results. tab: all | recent | favorites. filters: { sport, mode, muscle, equipment } (null = any).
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

// ponytail: assert self-check; becomes a unit test when tests land.
{
  const list = [
    { name: 'Bench Press', synonyms: ['flat bench'], muscle: 'Pectorals', equipment: 'Barbell', mode: 'loaded' },
    { name: 'Plank', muscle: 'Abs', equipment: 'Body Weight', mode: 'timed', favorite: true },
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
  if (filterExercises(list, { tab: 'favorites' }).length !== 1) throw new Error('exercises: favorites broken')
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
