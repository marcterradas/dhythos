import { useState } from 'react'
import { useFollow } from '@/ui/hooks/useFollow'
import { useT } from '@/ui/i18n'

const PEOPLE = 3
const exercisesOf = p => (p.exercises ?? []).map(e => e.name)
const hit = (q, terms) => !q || terms.some(term => term?.toLowerCase().includes(q))

/**
 * Discover segment: search + Sport and Exercise selects over public posts (shown like Home),
 * with athletes to follow above. Exercise options come from the posts of the chosen sport.
 * ponytail: filters look among the posts already loaded ("Show more" loads more). Upgrade: search on the server.
 */
export function useDiscover({ latest, suggestions }) {
  const t = useT()
  const [query, setQuery] = useState('')
  const [sport, setSport] = useState(null)
  const [exercise, setExercise] = useState(null)
  const rowOf = useFollow()

  const q = query.trim().toLowerCase()
  const bySport = latest.filter(p => !sport || p.sport === sport)
  const exercises = [...new Set(bySport.flatMap(exercisesOf))].sort()
  const posts = bySport.filter(
    p =>
      (!exercise || exercisesOf(p).includes(exercise)) &&
      hit(q, [p.title, p.text, p.user.name, p.user.username, ...exercisesOf(p)]),
  )
  const people = exercise
    ? []
    : suggestions.filter(u => (!sport || u.primarySport === sport) && hit(q, [u.name, u.username]))
  const filtered = !!(q || sport || exercise)
  const option = (id, label, active, pick) => ({ id: id ?? 'all', label, active, onPress: () => pick(id) })
  const pickSport = id => {
    setSport(id)
    setExercise(null)
  }

  return {
    query,
    setQuery,
    clear: () => setQuery(''),
    searchPlaceholder: t('discover.searchPlaceholder'),
    searchLabel: t('discover.search'),
    clearLabel: t('picker.clear'),
    sportLabel: t('discover.sport'),
    sports: [
      option(null, t('discover.allSports'), !sport, pickSport),
      ...[...new Set(latest.map(p => p.sport).filter(Boolean))].map(id =>
        option(id, t(`sport.${id}`), sport === id, pickSport),
      ),
    ],
    exerciseLabel: t('discover.exercise'),
    exercises: exercises.length
      ? [
          option(null, t('discover.allExercises'), !exercise, setExercise),
          ...exercises.map(name => option(name, name, exercise === name, setExercise)),
        ]
      : null,
    peopleTitle: t(filtered ? 'discover.people' : 'discover.athletesToFollow'),
    people: (q ? people : people.slice(0, PEOPLE)).map(rowOf),
    postsTitle: filtered ? t('discover.posts', { count: posts.length }) : t('discover.latest'),
    posts,
    // Finding someone is a result too, even with no posts.
    empty: !posts.length && !(q && people.length),
    emptyTitle: t(filtered ? 'discover.nothing' : 'discover.noPosts'),
    emptyText: !filtered ? t('discover.noPostsText') : q ? t('discover.noMatches', { query }) : t('discover.tryFilter'),
    resetLabel: t('discover.reset'),
    reset: filtered
      ? () => {
          setQuery('')
          pickSport(null)
        }
      : null,
  }
}
