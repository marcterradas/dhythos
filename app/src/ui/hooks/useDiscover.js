import { useState } from 'react'
import { useT } from '@/ui/i18n'

const PEOPLE = 3
const exercisesOf = p => (p.exercises ?? []).map(e => e.name)
const hit = (q, terms) => !q || terms.some(term => term?.toLowerCase().includes(q))

/**
 * Discover segment: search + Sport and Exercise selects over public posts (shown like Home),
 * with athletes to follow above. Exercise options come from the posts of the chosen sport.
 * ponytail: Follow is a local toggle until the API has followUser(); posts = Home feed until a public-posts endpoint.
 */
export function useDiscover({ feed, suggestions }) {
  const t = useT()
  const [query, setQuery] = useState('')
  const [sport, setSport] = useState(null)
  const [exercise, setExercise] = useState(null)
  const [followed, setFollowed] = useState(() => new Set())

  const q = query.trim().toLowerCase()
  const bySport = feed.filter(p => !sport || p.sport === sport)
  const exercises = [...new Set(bySport.flatMap(exercisesOf))].sort()
  const posts = bySport.filter(
    p =>
      (!exercise || exercisesOf(p).includes(exercise)) &&
      hit(q, [p.title, p.text, p.user.name, p.user.username, ...exercisesOf(p)]),
  )
  const people = exercise
    ? []
    : suggestions.filter(u => (!sport || u.sport.toLowerCase() === sport) && hit(q, [u.name, u.username, u.sport]))
  const filtered = !!(q || sport || exercise)
  const option = (id, label, active, pick) => ({ id: id ?? 'all', label, active, onPress: () => pick(id) })
  const pickSport = id => {
    setSport(id)
    setExercise(null)
  }
  const toggle = id =>
    setFollowed(prev => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })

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
      ...[...new Set(feed.map(p => p.sport).filter(Boolean))].map(id =>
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
    people: people.slice(0, PEOPLE).map(u => ({
      ...u,
      href: `/u/${u.username}`,
      followLabel: t(followed.has(u.id) ? 'common.following' : 'common.follow'),
      following: followed.has(u.id),
      toggle: () => toggle(u.id),
    })),
    postsTitle: filtered ? t('discover.posts', { count: posts.length }) : t('discover.latest'),
    posts,
    empty: !posts.length,
    emptyTitle: t('discover.nothing'),
    emptyText: q ? t('discover.noMatches', { query }) : t('discover.tryFilter'),
    resetLabel: t('discover.reset'),
    reset: filtered
      ? () => {
          setQuery('')
          pickSport(null)
        }
      : null,
  }
}
