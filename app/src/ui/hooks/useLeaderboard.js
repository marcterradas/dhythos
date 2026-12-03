import { useState } from 'react'
import {
  DISCIPLINES,
  DIVISIONS,
  EVENTS,
  categoryLabel,
  eventOf,
  groupOf,
  groupsOf,
  leaderboard,
} from 'shared/domain/rankeds'
import { ymd } from 'shared/domain/dates'
import { markValue, shortDate } from '@/ui/format'

const PAGE = 10
const SCOPES = [
  ['friends', 'Friends'],
  ['global', 'Global'],
  ['territorial', 'Territorial'],
]
const PERIODS = [
  ['lifetime', 'Lifetime'],
  ['month', 'This month'],
]

/** Category (lower bound) to start on: mine when competing in that division, else the lightest. */
const defaultCategory = (eventId, division, competitor) => {
  if (eventOf(eventId).kind === 'cardio') return null
  const mine = competitor?.division === division && groupOf(eventId, division, competitor.bodyweightKg)
  return mine ? mine.lower : groupsOf(eventId, division)[0].lower
}

/**
 * Rankeds leaderboard (brief §7.9): scope Friends / Global / Territorial, discipline → event, division, category
 * (strength), period. Rows come from domain leaderboard(): best mark per athlete,
 * shared positions on ties. Changing discipline/event/division resets the category; other filters are kept.
 * Props via args: entries (BoardEntry[]), competitor, eventId (fixed event: event page) or initialEventId.
 */
export function useLeaderboard({ entries, competitor, eventId: fixed, initialEventId }) {
  const start = fixed ?? initialEventId ?? EVENTS[0].id
  const [eventId, setEventId] = useState(start)
  const [division, setDivision] = useState(competitor?.division ?? 'Male')
  const [category, setCategory] = useState(() => defaultCategory(start, competitor?.division ?? 'Male', competitor))
  const [scope, setScope] = useState('global')
  const [territory, setTerritory] = useState('city')
  const [period, setPeriod] = useState('lifetime')
  const [limit, setLimit] = useState(PAGE)

  const current = fixed ?? eventId
  const event = eventOf(current)
  const region = competitor?.region
  const pickEvent = id => {
    setEventId(id)
    setCategory(defaultCategory(id, division, competitor))
    setLimit(PAGE)
  }
  const today = new Date()
  const rows = leaderboard(entries, {
    eventId: current,
    division,
    category,
    scope,
    period,
    monthStart: ymd(new Date(today.getFullYear(), today.getMonth(), 1)),
    territory: region && { country: region.country, city: territory === 'city' ? region.city : null },
  })
  const row = r => ({
    id: r.athlete.id,
    href: `/u/${r.athlete.username}`,
    position: String(r.position),
    name: r.me ? 'You' : r.athlete.name,
    avatar: r.athlete.avatar,
    me: r.me,
    tier: r.tier.id,
    value: markValue(event, r.value),
    sub: `${r.tier.label} · ${shortDate(r.date)}`,
  })
  const shown = rows.slice(0, limit)
  const mine = rows.find(r => r.me)
  const groupLabel =
    event.kind === 'strength' ? categoryLabel(groupsOf(current, division).find(g => g.lower === category)) : null
  const noRegion = scope === 'territorial' && !region

  return {
    fixed: !!fixed,
    scopes: SCOPES.map(([id, label]) => ({
      id,
      label,
      active: scope === id,
      onPress: () => {
        setScope(id)
        setLimit(PAGE)
      },
    })),
    territories:
      scope === 'territorial' && region
        ? [
            ['city', region.city],
            ['country', region.country],
          ]
            .filter(([, l]) => l)
            .map(([id, label]) => ({ id, label, active: territory === id, onPress: () => setTerritory(id) }))
        : [],
    disciplines: DISCIPLINES.map(d => ({
      id: d.id,
      label: d.label,
      active: d.id === event.discipline,
      onPress: () => pickEvent(EVENTS.find(e => e.discipline === d.id).id),
    })),
    events: EVENTS.filter(e => e.discipline === event.discipline).map(e => ({
      id: e.id,
      label: e.label,
      active: e.id === current,
      onPress: () => pickEvent(e.id),
    })),
    divisions: DIVISIONS.map(d => ({
      id: d,
      active: d === division,
      onPress: () => {
        setDivision(d)
        setCategory(defaultCategory(current, d, competitor))
        setLimit(PAGE)
      },
    })),
    categories:
      event.kind === 'strength'
        ? groupsOf(current, division).map(g => ({
            id: String(g.lower),
            label: categoryLabel(g),
            active: g.lower === category,
            onPress: () => {
              setCategory(g.lower)
              setLimit(PAGE)
            },
          }))
        : [],
    periods: PERIODS.map(([id, label]) => ({ id, label, active: period === id, onPress: () => setPeriod(id) })),
    context: [
      event.label,
      division,
      groupLabel,
      SCOPES.find(s => s[0] === scope)[1],
      PERIODS.find(p => p[0] === period)[1],
      `${rows.length} athlete${rows.length === 1 ? '' : 's'}`,
    ]
      .filter(Boolean)
      .join(' · '),
    scopeNote:
      scope === 'friends'
        ? 'Friends = you and the athletes you follow (demo definition).'
        : scope === 'territorial'
          ? 'Territorial uses the region athletes chose to share, never GPS.'
          : null,
    empty: !rows.length,
    emptyText: noRegion
      ? 'Add a region to your competition data to see territorial boards.'
      : 'No eligible marks for these filters yet.',
    rows: shown.map(row),
    me: mine && !shown.includes(mine) ? row(mine) : null,
    more: rows.length > limit ? () => setLimit(l => l + PAGE) : null,
    tieNote: 'Tied results share a position (demo policy, not a final sporting rule).',
  }
}
