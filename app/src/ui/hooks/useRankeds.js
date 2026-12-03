import { useState } from 'react'
import { DISCIPLINES, EVENTS, eventRanks, eventOf, tierIndex, topRanks } from 'shared/domain/rankeds'
import { gapValue, markValue, shortDate } from '@/ui/format'
import { useT } from '@/ui/i18n'

/**
 * Rankeds overview (brief §7.3): top-3 ranks, the next threshold of the best one,
 * discipline tiles (tap to list their events), My Marks (each links to its Journal session). Tiers come from domain/rankeds, never app points.
 */
export function useRankeds({ competitor, marks }) {
  const t = useT()
  const [open, setOpen] = useState(null)
  const ranks = eventRanks(marks)
  const top = topRanks(ranks)
  const main = top[0]

  const eventRow = r => {
    const tier = r.official?.tier.id ?? 'unranked'
    const value = r.official ? markValue(r.event, r.official.mark.value) : t('rankeds.noMark')
    return {
      id: r.event.id,
      label: r.event.label,
      href: `/rankeds/${r.event.id}`,
      tier,
      tierLabel: t(`tier.${tier}`),
      value,
      sub: `${t(`tier.${tier}`)} · ${value}`,
    }
  }

  return {
    competing: !!competitor,
    boardEvent: main?.event.id,
    hasRanks: !!top.length,
    top: top.map((r, i) => {
      const row = eventRow(r)
      return { ...row, size: i === 0 ? 'lg' : 'md', a11y: `${row.label}: ${row.tierLabel}, ${row.value}` }
    }),
    next:
      main &&
      (main.official.next
        ? t('rankeds.nextIn', {
            event: main.event.label,
            tier: t(`tier.${main.official.next.tier.id}`),
            value: markValue(main.event, main.official.next.threshold),
            gap: gapValue(main.event, main.official.next.gap),
          })
        : t('rankeds.topIn', { event: main.event.label })),
    hasRanksTitle: t('rankeds.readyTitle'),
    readyText: t('rankeds.readyText'),
    disciplinesTitle: t('rankeds.disciplines'),
    marksTitle: t('rankeds.myMarks'),
    boardsTitle: t('shelf.leaderboards'),
    disciplines: DISCIPLINES.map(d => {
      const rows = ranks.filter(r => r.event.discipline === d.id)
      const best = rows
        .filter(r => r.official)
        .sort((a, b) => tierIndex(b.official.tier.id) - tierIndex(a.official.tier.id))[0]
      return {
        id: d.id,
        label: t(`discipline.${d.id}`),
        sport: d.sport,
        sub: `${t('count.events', { count: EVENTS.filter(e => e.discipline === d.id).length })} · ${best ? t('rankeds.tierIn', { tier: t(`tier.${best.official.tier.id}`), event: best.event.label }) : t('rankeds.noRanks')}`,
        tier: best?.official.tier.id ?? 'unranked',
        open: open === d.id,
        toggle: () => setOpen(o => (o === d.id ? null : d.id)),
        events: rows.map(eventRow),
      }
    }),
    marks: [...marks]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(m => {
        const event = eventOf(m.eventId)
        return {
          id: m.id,
          href: `/session/${m.sourceId}`,
          title: `${event.label} · ${markValue(event, m.value)}`,
          date: shortDate(m.date),
        }
      }),
  }
}
