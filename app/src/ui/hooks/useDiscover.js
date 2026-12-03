import { useState } from 'react'
import { router } from 'expo-router'
import { eventRanks, groupOf, leaderboard, topRanks } from 'shared/domain/rankeds'
import { markValue } from '@/ui/format'
import { getLocale, useT } from '@/ui/i18n'

// One row shape for every kind, so the list markup is written once.
const sourcesFrom = ({ suggestions, routines, exercises, feed }, t) => [
  {
    id: 'people',
    label: t('discover.people'),
    action: t('common.follow'),
    done: t('common.following'),
    items: suggestions.map(u => ({
      id: u.id,
      title: u.name,
      sub: `@${u.username} · ${u.sport}`,
      avatar: u.avatar,
      href: `/u/${u.username}`,
      terms: [u.name, u.username, u.sport],
    })),
  },
  {
    id: 'workouts',
    label: t('discover.workouts'),
    items: routines.map(w => ({
      id: w.id,
      title: w.title,
      sport: w.sport,
      href: `/workouts/${w.id}`,
      sub: [
        w.creator.name,
        t('count.minutes', { count: w.durationMin }),
        w.level,
        `★ ${w.rating.toLocaleString(getLocale(), { minimumFractionDigits: 1 })}`,
        w.savedAs && t('discover.saved'),
      ]
        .filter(Boolean)
        .join(' · '),
      terms: [w.title, w.sport, w.level, w.creator.name, ...w.exercises.map(x => x.name)],
    })),
  },
  {
    id: 'exercises',
    label: t('discover.exercises'),
    action: t('discover.add'),
    done: t('discover.added'),
    items: exercises.map(e => ({
      id: e.id,
      title: e.name,
      sub: [e.muscle, e.equipment].filter(Boolean).join(' · '),
      image: e.image,
      text: e.steps?.[0],
      exercise: e,
      terms: [e.name, e.muscle, e.equipment, e.bodyPart, ...(e.secondary ?? []), ...(e.synonyms ?? [])].filter(Boolean),
    })),
  },
  {
    id: 'posts',
    label: t('discover.posts'),
    items: feed.map(p => ({
      id: p.id,
      title: p.title,
      sub: `${p.user.name} · ${p.when}`,
      avatar: p.user.avatar,
      text: p.text,
      href: `/post/${p.id}`,
      terms: [p.title, p.text, p.user.name].filter(Boolean),
    })),
  },
]

const TRENDING = ['#PullUpProgress', '#April30Mobility', '#Sub50_10k', '#PostureFix', '#ZeroSugarApril']
const DISCOVER = [
  { id: 'people', label: 'discover.athletesToFollow', take: 4 },
  { id: 'workouts', label: 'discover.popularWorkouts', take: 4 },
  { id: 'exercises', label: 'discover.exercisesToLearn', take: 4 },
]
const PREVIEW = 4

/**
 * Discover segment: unified search over every kind, kind chips, curated lists when idle,
 * plus the Rankeds teaser (top of the friends board).
 * ponytail: Follow/Add are local "kind:id" toggles until the API has those endpoints.
 */
export function useDiscover(data, setTab) {
  const t = useT()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState(null)
  const [saved, setSaved] = useState(() => new Set())
  const [openExercise, setOpenExercise] = useState(null)

  const q = query.trim().toLowerCase().replace(/^#/, '')
  const matches = sourcesFrom(data, t).map(s => ({
    ...s,
    hits: s.items.filter(i => !q || i.terms.some(term => term.toLowerCase().includes(q))),
  }))
  const groups = matches.filter(g => g.hits.length && (!kind || kind === g.id))
  const total = groups.reduce((a, g) => a + g.hits.length, 0)
  const idle = !q && !kind
  const pick = id => setKind(k => (k === id ? null : id))
  const toggle = key =>
    setSaved(prev => {
      const next = new Set(prev)
      if (!next.delete(key)) next.add(key)
      return next
    })

  const row = (g, i) => {
    const key = `${g.id}:${i.id}`
    const done = saved.has(key)
    return {
      ...i,
      key,
      onPress: i.exercise ? () => setOpenExercise(i.exercise) : i.href ? () => router.push(i.href) : undefined,
      action: g.action && { label: done ? g.done : g.action, done, onPress: () => toggle(key) },
    }
  }
  const sections = idle
    ? DISCOVER.map(d => {
        const g = matches.find(s => s.id === d.id)
        return {
          id: g.id,
          label: t(d.label),
          rows: g.hits.slice(0, d.take).map(i => row(g, i)),
          more: g.hits.length > d.take,
        }
      })
    : groups.map(g => ({
        id: g.id,
        label: `${g.label}  ${g.hits.length}`,
        rows: (kind ? g.hits : g.hits.slice(0, PREVIEW)).map(i => row(g, i)),
        more: !kind && g.hits.length > PREVIEW,
      }))

  // Rankeds teaser: friends board of my best event (or the 5 km when not competing).
  const { competitor, marks } = data.rankeds
  const best = topRanks(eventRanks(marks), 1)[0]?.event ?? { id: 'run-5k', label: '5 km', kind: 'cardio' }
  const division = competitor?.division ?? 'Male'
  const friends = leaderboard(data.board, {
    eventId: best.id,
    division,
    scope: 'friends',
    period: 'lifetime',
    category:
      best.kind === 'strength' && competitor ? groupOf(best.id, division, competitor.bodyweightKg)?.lower : null,
  })
  const mine = friends.find(r => r.me)
  return {
    query,
    setQuery,
    clear: () => setQuery(''),
    chips: matches
      .filter(m => !q || m.hits.length || m.id === kind)
      .map(m => ({
        id: m.id,
        label: q ? `${m.label}  ${m.hits.length}` : m.label,
        active: kind === m.id,
        onPress: () => pick(m.id),
      })),
    idle,
    nothing: !idle && !total,
    nothingTitle: t('discover.nothing'),
    nothingText: query ? t('discover.noMatches', { query }) : t('discover.tryFilter'),
    resultsLabel: q ? t('discover.resultsFor', { count: total, query }) : t('discover.results', { count: total }),
    sections: sections.map(s => ({ ...s, seeAll: s.more ? () => pick(s.id) : null, credit: s.id === 'exercises' })),
    trending: TRENDING.map(tag => ({ tag, onPress: () => setQuery(tag) })),
    topTitle: t('discover.friendsTop', { event: best.label }),
    rankedsAction: t('nav.rankeds'),
    trendingTitle: t('discover.trending'),
    searchPlaceholder: t('discover.searchPlaceholder'),
    searchLabel: t('discover.search'),
    clearLabel: t('picker.clear'),
    seeAll: t('common.seeAll'),
    top: friends.slice(0, 3).map(r => ({
      id: r.athlete.id,
      pos: r.position,
      me: r.me,
      avatar: r.athlete.avatar,
      name: r.me ? t('common.you') : r.athlete.name,
      tier: r.tier.id,
      pts: markValue(best, r.value),
    })),
    myRank: mine ? t('discover.myRank', { position: mine.position, count: friends.length }) : t('discover.getOnBoard'),
    toRankeds: () => setTab('rankeds'),
    openExercise,
    closeExercise: () => setOpenExercise(null),
  }
}
