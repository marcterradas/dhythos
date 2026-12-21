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
import { useT } from '@/ui/i18n'

const PAGE = 10
const SCOPES = ['friends', 'global', 'territorial']
const PERIODS = ['lifetime', 'month']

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
  const t = useT()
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
  const row = r => {
    const name = r.me ? t('common.you') : r.athlete.name
    const value = markValue(event, r.value)
    const sub = `${t(`tier.${r.tier.id}`)} · ${shortDate(r.date)}`
    return {
      id: r.athlete.id,
      href: `/u/${r.athlete.username}`,
      position: String(r.position),
      name,
      avatar: r.athlete.avatar,
      me: r.me,
      tier: r.tier.id,
      value,
      sub,
      a11y: `${r.position}. ${name}, ${value}, ${sub}`,
    }
  }
  const shown = rows.slice(0, limit)
  const mine = rows.find(r => r.me)
  const groupLabel =
    event.kind === 'strength' ? categoryLabel(groupsOf(current, division).find(g => g.lower === category)) : null
  const noRegion = scope === 'territorial' && !region

  const scopes = SCOPES.map(id => ({
    id,
    label: t(`board.scope.${id}`),
    active: scope === id,
    onPress: () => {
      setScope(id)
      setLimit(PAGE)
    },
  }))
  const territories =
    scope === 'territorial' && region
      ? [
          ['city', region.city],
          ['country', region.country],
        ]
          .filter(([, l]) => l)
          .map(([id, label]) => ({ id, label, active: territory === id, onPress: () => setTerritory(id) }))
      : []
  const disciplines = DISCIPLINES.map(d => ({
    id: d.id,
    label: t(`discipline.${d.id}`),
    active: d.id === event.discipline,
    onPress: () => pickEvent(EVENTS.find(e => e.discipline === d.id).id),
  }))
  const events = EVENTS.filter(e => e.discipline === event.discipline).map(e => ({
    id: e.id,
    label: e.label,
    active: e.id === current,
    onPress: () => pickEvent(e.id),
  }))
  const divisions = DIVISIONS.map(d => ({
    id: d,
    label: t(`division.${d}`),
    active: d === division,
    onPress: () => {
      setDivision(d)
      setCategory(defaultCategory(current, d, competitor))
      setLimit(PAGE)
    },
  }))
  const categories =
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
      : []
  const periods = PERIODS.map(id => ({
    id,
    label: t(`board.period.${id}`),
    active: period === id,
    onPress: () => setPeriod(id),
  }))
  return {
    filters: [
      !fixed && { id: 'discipline', label: t('board.filter.discipline'), options: disciplines },
      !fixed && { id: 'event', label: t('board.filter.event'), options: events },
      { id: 'scope', label: t('board.filter.scope'), options: scopes },
      territories.length > 0 && { id: 'territory', label: t('board.filter.territory'), options: territories },
      { id: 'division', label: t('board.filter.division'), options: divisions },
      categories.length > 0 && { id: 'category', label: t('board.filter.category'), options: categories },
      { id: 'period', label: t('board.filter.period'), options: periods },
    ].filter(Boolean),
    context: [
      event.label,
      t(`division.${division}`),
      groupLabel,
      t(`board.scope.${scope}`),
      t(`board.period.${period}`),
      t('count.athletes', { count: rows.length }),
    ]
      .filter(Boolean)
      .join(' · '),
    scopeNote:
      scope === 'friends' ? t('board.friendsNote') : scope === 'territorial' ? t('board.territorialNote') : null,
    empty: !rows.length,
    emptyText: noRegion ? t('board.noRegion') : t('board.empty'),
    rows: shown.map(row),
    me: mine && !shown.includes(mine) ? row(mine) : null,
    more: rows.length > limit ? () => setLimit(l => l + PAGE) : null,
    tieNote: t('board.tieNote'),
    moreLabel: t('board.more'),
    meTitle: t('board.yourPosition'),
  }
}
