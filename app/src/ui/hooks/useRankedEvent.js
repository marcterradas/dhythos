import { useState } from 'react'
import { router } from 'expo-router'
import { api } from '@/api'
import {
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
import { useT } from '@/ui/i18n'

const loadRankeds = async () => {
  const [rankeds, board] = await Promise.all([api.getRankeds(), api.getBoardEntries()])
  return { ...rankeds, board }
}
const TABS = ['overview', 'board', 'standards', 'history']

/**
 * Event page (brief §7.5): rank + next threshold + tier rail, Standards for a division/category
 * (selected = my competition data, else a browsing filter), My history, and the Rank Calculator.
 */
export function useRankedEvent(eventId) {
  const t = useT()
  const event = eventOf(eventId)
  const { data, error, reload } = useLoad(loadRankeds)
  const [tab, setTab] = useState('overview')
  const [division, setDivision] = useState(null)
  const [category, setCategory] = useState(null)
  const [calcOpen, setCalcOpen] = useState(false)

  if (!event)
    return {
      missing: true,
      missingTitle: t('event.notFound'),
      missingText: t('event.notFoundText'),
      goRankeds: t('event.goRankeds'),
    }
  if (!data) return { loading: true, error, retry: reload }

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
    breadcrumb: `${t('nav.rankeds')} / ${t(`discipline.${event.discipline}`)}`,
    backLabel: t('common.back'),
    calcLabel: t('calc.title'),
    title: event.label,
    note: event.note,
    tabs: TABS.map(id => ({ id, label: t(`event.tab.${id}`) })),
    tab,
    setTab,
    back: () => (router.canGoBack() ? router.back() : router.replace('/explore?tab=rankeds')),

    overview: {
      tier: off?.tier.id ?? 'unranked',
      tierLabel: t(`tier.${off?.tier.id ?? 'unranked'}`),
      context: off ? [t(`division.${div}`), categoryLabel(off.group)].filter(Boolean).join(' · ') : null,
      best: off && t('event.best', { value: v(off.mark.value), date: shortDate(off.mark.date) }),
      next:
        off &&
        (off.next
          ? t('event.next', { tier: t(`tier.${off.next.tier.id}`), value: v(off.next.threshold) })
          : t('rankeds.topTier')),
      gap: off?.next ? t('event.toGo', { gap: gapValue(event, off.next.gap) }) : null,
      empty: !off,
      emptyText: t('event.emptyText'),
      journalLabel: t('event.openJournal'),
      journalHref: '/journal',
      rail: TIERS.map((tier, i) => {
        const label = t(`tier.${tier.id}`)
        const value = i === 0 ? t('event.belowBronze') : `${strength ? '≥' : '≤'} ${v(railGroup.thresholds[i - 1])}`
        const state = t(i === current ? 'event.current' : i < current ? 'event.reached' : 'event.locked')
        return {
          id: tier.id,
          label,
          value,
          state,
          a11y: `${label}, ${value}, ${state}`,
          locked: i > current,
          current: i === current,
        }
      }),
    },

    standards: {
      divisions: DIVISIONS.map(d => ({
        id: d,
        label: t(`division.${d}`),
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
      source: competitor && division == null && category == null ? t('event.yourData') : t('event.browsing'),
      rows: TIERS.slice(1).map((tier, i) => ({
        id: tier.id,
        label: t(`tier.${tier.id}`),
        value: t(strength ? 'event.min' : 'event.max', { value: v(group.thresholds[i]) }),
      })),
      notice: t('event.notice', { version: STANDARDS_VERSION }),
    },

    history: marks
      .filter(m => m.eventId === event.id)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(m => ({
        id: m.id,
        href: `/session/${m.sourceId}`,
        title: v(m.value),
        sub: [
          shortDate(m.date),
          t(`division.${m.division}`),
          categoryLabel(groupOf(event.id, m.division, m.bodyweightKg)),
        ]
          .filter(Boolean)
          .join(' · '),
      })),
    noHistory: !marks.some(m => m.eventId === event.id),
    noHistoryTitle: t('event.noMarks'),
    noHistoryText: t('event.noMarksText'),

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
