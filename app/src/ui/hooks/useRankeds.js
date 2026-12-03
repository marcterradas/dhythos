import { useState } from 'react'
import { DISCIPLINES, EVENTS, PENDING, eventRanks, eventOf, tierIndex, topRanks } from 'shared/domain/rankeds'
import { MARK_STATUS, gapValue, markValue, shortDate } from '@/ui/format'

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

/**
 * Rankeds overview (brief §7.3): top-3 official ranks, the next threshold of the best one, pending count,
 * discipline tiles (tap to list their events), My Marks. Tiers come from domain/rankeds, never app points.
 */
export function useRankeds({ competitor, marks }) {
  const [open, setOpen] = useState(null)
  const ranks = eventRanks(marks)
  const top = topRanks(ranks)
  const main = top[0]
  const pending = marks.filter(m => PENDING.includes(m.status)).length

  const eventRow = r => ({
    id: r.event.id,
    label: r.event.label,
    href: `/rankeds/${r.event.id}`,
    tier: r.official?.tier.id ?? 'unranked',
    tierLabel: r.official?.tier.label ?? 'Unranked',
    value: r.official ? markValue(r.event, r.official.mark.value) : 'No mark',
    pending: !!r.pending,
    sub: `${r.official?.tier.label ?? 'Unranked'} · ${r.official ? markValue(r.event, r.official.mark.value) : 'No mark'}`,
  })

  return {
    competing: !!competitor,
    boardEvent: main?.event.id,
    hasRanks: !!top.length,
    top: top.map((r, i) => ({ ...eventRow(r), size: i === 0 ? 72 : 44, discipline: DISCIPLINES.find(d => d.id === r.event.discipline).label })),
    next: main && (main.official.next
      ? `Next in ${main.event.label}: ${main.official.next.tier.label} at ${markValue(main.event, main.official.next.threshold)}, ${gapValue(main.event, main.official.next.gap)} to go.`
      : `${main.event.label}: highest tier reached.`),
    pendingLabel: pending ? `${plural(pending, 'mark')} pending validation` : null,
    disciplines: DISCIPLINES.map(d => {
      const rows = ranks.filter(r => r.event.discipline === d.id)
      const best = rows.filter(r => r.official).sort((a, b) => tierIndex(b.official.tier.id) - tierIndex(a.official.tier.id))[0]
      return {
        id: d.id,
        label: d.label,
        sport: d.sport,
        sub: `${plural(EVENTS.filter(e => e.discipline === d.id).length, 'event')} · ${best ? `${best.official.tier.label} in ${best.event.label}` : 'No ranks yet'}`,
        tier: best?.official.tier.id ?? 'unranked',
        open: open === d.id,
        toggle: () => setOpen(o => (o === d.id ? null : d.id)),
        events: rows.map(eventRow),
      }
    }),
    marks: [...marks].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).map(m => {
      const event = eventOf(m.eventId)
      const [status, tone] = MARK_STATUS[m.status]
      return { id: m.id, href: `/rankeds/mark/${m.id}`, title: `${event.label} · ${markValue(event, m.value)}`, date: shortDate(m.date), status, tone }
    }),
  }
}
