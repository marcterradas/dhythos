import { useState } from 'react'
import { router } from 'expo-router'
import { eventRanks, groupOf, leaderboard, topRanks } from 'shared/domain/rankeds'
import { markValue } from '@/ui/format'

// One row shape for every kind, so the list markup is written once.
const sourcesFrom = ({ suggestions, routines, exercises, challenges, feed }) => [
  {
    id: 'people', label: 'People', action: 'Follow', done: 'Following',
    items: suggestions.map(u => ({
      id: u.id, title: u.name, sub: `@${u.username} · ${u.sport}`, avatar: u.avatar, href: `/u/${u.username}`,
      terms: [u.name, u.username, u.sport],
    })),
  },
  {
    id: 'workouts', label: 'Workouts',
    items: routines.map(w => ({
      id: w.id, title: w.title, sport: w.sport, href: `/workouts/${w.id}`,
      sub: `${w.creator.name} · ${w.durationMin} min · ${w.level} · ★ ${w.rating.toLocaleString(undefined, { minimumFractionDigits: 1 })}${w.savedAs ? ' · Saved' : ''}`,
      terms: [w.title, w.sport, w.level, w.creator.name, ...w.exercises.map(x => x.name)],
    })),
  },
  {
    id: 'exercises', label: 'Exercises', action: 'Add', done: 'Added',
    items: exercises.map(e => ({
      id: e.id, title: e.name, sub: [e.muscle, e.equipment].filter(Boolean).join(' · '), image: e.image, text: e.steps?.[0], exercise: e,
      terms: [e.name, e.muscle, e.equipment, e.bodyPart, ...(e.secondary ?? []), ...(e.synonyms ?? [])].filter(Boolean),
    })),
  },
  {
    id: 'challenges', label: 'Challenges', action: 'Join', done: 'Joined',
    items: challenges.map(c => ({
      id: c.id, title: c.title, sub: `${c.members.toLocaleString()} members · ${c.daysLeft} days left`, icon: 'flag-outline',
      terms: [c.title],
    })),
  },
  {
    id: 'posts', label: 'Posts',
    items: feed.map(p => ({
      id: p.id, title: p.title, sub: `${p.user.name} · ${p.when}`, avatar: p.user.avatar, text: p.text, href: `/post/${p.id}`,
      terms: [p.title, p.text, p.user.name].filter(Boolean),
    })),
  },
]

const TRENDING = ['#PullUpProgress', '#April30Mobility', '#Sub50_10k', '#PostureFix', '#ZeroSugarApril']
const DISCOVER = [
  { id: 'people', label: 'Athletes to follow', take: 4 },
  { id: 'workouts', label: 'Popular workouts', take: 4 },
  { id: 'exercises', label: 'Exercises to learn', take: 4 },
  { id: 'challenges', label: 'Open challenges', take: 2 },
]
const PREVIEW = 4

/**
 * Discover segment: unified search over every kind, kind chips, curated lists when idle,
 * plus the two teasers (top of the board → Rankeds, pending reviews → Review).
 * ponytail: Follow/Add/Join are local "kind:id" toggles until the API has those endpoints.
 */
export function useDiscover(data, setTab) {
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState(null)
  const [saved, setSaved] = useState(() => new Set())
  const [openExercise, setOpenExercise] = useState(null)

  const q = query.trim().toLowerCase().replace(/^#/, '')
  const matches = sourcesFrom(data).map(s => ({ ...s, hits: s.items.filter(i => !q || i.terms.some(t => t.toLowerCase().includes(q))) }))
  const groups = matches.filter(g => g.hits.length && (!kind || kind === g.id))
  const total = groups.reduce((a, g) => a + g.hits.length, 0)
  const idle = !q && !kind
  const pick = id => setKind(k => (k === id ? null : id))
  const toggle = key => setSaved(prev => {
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
        return { id: g.id, label: d.label, rows: g.hits.slice(0, d.take).map(i => row(g, i)), more: g.hits.length > d.take }
      })
    : groups.map(g => ({
        id: g.id,
        label: `${g.label}  ${g.hits.length}`,
        rows: (kind ? g.hits : g.hits.slice(0, PREVIEW)).map(i => row(g, i)),
        more: !kind && g.hits.length > PREVIEW,
      }))

  const pending = data.queue.filter(s => !s.myVote)
  // Rankeds teaser: friends board of my best event (or the 5 km when not competing).
  const { competitor, marks } = data.rankeds
  const best = topRanks(eventRanks(marks), 1)[0]?.event ?? { id: 'run-5k', label: '5 km', kind: 'cardio' }
  const division = competitor?.division ?? 'Male'
  const friends = leaderboard(data.board, {
    eventId: best.id, division, scope: 'friends', period: 'lifetime',
    category: best.kind === 'strength' && competitor ? groupOf(best.id, division, competitor.bodyweightKg)?.lower : null,
  })
  const mine = friends.find(r => r.me)
  return {
    query, setQuery, clear: () => setQuery(''),
    chips: matches.filter(m => !q || m.hits.length || m.id === kind)
      .map(m => ({ id: m.id, label: q ? `${m.label}  ${m.hits.length}` : m.label, active: kind === m.id, onPress: () => pick(m.id) })),
    idle,
    nothing: !idle && !total,
    nothingText: query ? `No matches for "${query}".` : 'Try a different filter.',
    resultsLabel: `${total} result${total === 1 ? '' : 's'}${q ? ` for “${query}”` : ''}`,
    sections: sections.map(s => ({ ...s, seeAll: s.more ? () => pick(s.id) : null, credit: s.id === 'exercises' })),
    trending: TRENDING.map(t => ({ tag: t, onPress: () => setQuery(t) })),
    topTitle: `Friends · ${best.label}`,
    top: friends.slice(0, 3).map(r => ({
      id: r.athlete.id, pos: r.position, me: r.me, avatar: r.athlete.avatar, name: r.me ? 'You' : r.athlete.name, tier: r.tier.id, pts: markValue(best, r.value),
    })),
    myRank: mine ? `You're #${mine.position} of ${friends.length} among friends` : 'Compete when you are ready: submit a logged result.',
    toRankeds: () => setTab('rankeds'),
    review: {
      text: `${pending.length} high-tier lift${pending.length === 1 ? '' : 's'} need verifying. Every review counts toward your reviewer badge.`,
      faces: pending.slice(0, 4).map(s => ({ id: s.id, avatar: s.athlete.avatar })),
      extra: pending.length > 4 ? `+${pending.length - 4}` : null,
      open: () => setTab('review'),
    },
    openExercise,
    closeExercise: () => setOpenExercise(null),
  }
}
