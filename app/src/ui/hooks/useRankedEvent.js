import { useState } from 'react'
import { router } from 'expo-router'
import { api } from '@/api'
import {
  DISCIPLINES,
  DIVISIONS,
  STANDARDS_VERSION,
  TIERS,
  categoryLabel,
  eventOf,
  eventRanks,
  groupOf,
  groupsOf,
  tierIndex,
} from 'shared/domain/rankeds'
import { gapValue, markValue, shortDate } from '@/ui/format'
import { useLoad } from '@/ui/hooks/useLoad'

const loadRankeds = async () => {
  const [rankeds, board] = await Promise.all([api.getRankeds(), api.getBoardEntries()])
  return { ...rankeds, board }
}
const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'board', label: 'Leaderboard' },
  { id: 'standards', label: 'Standards' },
  { id: 'history', label: 'My history' },
]

/**
 * Event page (brief §7.5): rank + next threshold + tier rail, Standards for a division/category
 * (selected = my competition data, else a browsing filter), My history, and the Rank Calculator.
 */
export function useRankedEvent(eventId) {
  const event = eventOf(eventId)
  const { data } = useLoad(loadRankeds)
  const [tab, setTab] = useState('overview')
  const [division, setDivision] = useState(null)
  const [category, setCategory] = useState(null)
  const [calcOpen, setCalcOpen] = useState(false)

  if (!event) return { missing: true }
  if (!data) return { loading: true }

  const { competitor, marks } = data
  const div = division ?? competitor?.division ?? 'Male'
  const groups = groupsOf(event.id, div)
  const mineGroup = competitor && division == null ? groupOf(event.id, div, competitor.bodyweightKg) : null
  const group = groups[category ?? groups.indexOf(mineGroup)] ?? groups[0]
  const rank = eventRanks(marks).find(r => r.event.id === event.id)
  const off = rank.official
  const v = n => markValue(event, n)
  const strength = event.kind === 'strength'

  // Rail: thresholds of the category the best mark sits in, else the selected one.
  const railGroup = off?.group ?? group
  const current = off ? tierIndex(off.tier.id) : -1

  return {
    breadcrumb: `Rankeds / ${DISCIPLINES.find(d => d.id === event.discipline).label}`,
    title: event.label,
    note: event.note,
    tabs: TABS,
    tab,
    setTab,
    back: () => (router.canGoBack() ? router.back() : router.replace('/explore?tab=rankeds')),

    overview: {
      tier: off?.tier.id ?? 'unranked',
      tierLabel: off ? off.tier.label : 'Unranked',
      context: off ? [div, categoryLabel(off.group)].filter(Boolean).join(' · ') : null,
      best: off && `Best ${v(off.mark.value)} · ${shortDate(off.mark.date)}`,
      next: off && (off.next ? `Next: ${off.next.tier.label} at ${v(off.next.threshold)}` : 'Highest tier reached'),
      gap: off?.next ? `${gapValue(event, off.next.gap)} to go` : null,
      empty: !off,
      emptyText: 'No mark yet. Log this event in your Journal with a video and it ranks automatically.',
      journalHref: '/journal',
      rail: TIERS.map((t, i) => ({
        id: t.id,
        label: t.label,
        value: i === 0 ? 'Below Bronze' : `${strength ? '≥' : '≤'} ${v(railGroup.thresholds[i - 1])}`,
        state: i === current ? 'Current' : i < current ? 'Reached' : 'Locked',
        locked: i > current,
        current: i === current,
      })),
    },

    standards: {
      divisions: DIVISIONS.map(d => ({
        id: d,
        active: d === div,
        onPress: () => {
          setDivision(d)
          setCategory(null)
        },
      })),
      categories: strength
        ? groups.map((g, i) => ({
            id: `${i}`,
            label: categoryLabel(g),
            active: g === group,
            onPress: () => setCategory(i),
          }))
        : [],
      source:
        competitor && division == null && category == null
          ? 'Showing your competition division and category.'
          : 'Browsing filter: not your competition data.',
      rows: TIERS.slice(1).map((t, i) => ({
        id: t.id,
        label: t.label,
        value: `${strength ? 'Min' : 'Max'} ${v(group.thresholds[i])}`,
      })),
      notice: `Standards ${STANDARDS_VERSION}: provisional reference data, not federation-certified norms. Initiate = an eligible mark below Bronze.`,
    },

    history: marks
      .filter(m => m.eventId === event.id)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(m => ({
        id: m.id,
        href: `/session/${m.sourceId}`,
        title: v(m.value),
        sub: [shortDate(m.date), m.division, categoryLabel(groupOf(event.id, m.division, m.bodyweightKg))]
          .filter(Boolean)
          .join(' · '),
      })),
    noHistory: !marks.some(m => m.eventId === event.id),

    board: { entries: data.board, competitor, eventId: event.id },
    calc: {
      visible: calcOpen,
      open: () => setCalcOpen(true),
      onClose: () => setCalcOpen(false),
      event,
      defaults: { division: div, bodyweightKg: competitor?.bodyweightKg ?? null },
    },
  }
}
