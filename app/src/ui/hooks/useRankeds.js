import { useState } from 'react'
import { DISCIPLINES, EVENTS, eventRanks, eventOf, friendsMarks, tierIndex, topRanks } from 'shared/domain/rankeds'
import { gapValue, markValue, shortDate } from '@/ui/format'
import { useT } from '@/ui/i18n'

/**
 * Rankeds overview (brief §7.3): top-3 ranks, the next threshold of the best one,
 * discipline tiles (tap to list their events), My Marks (each links to its Journal session), friends' latest marks
 * (each links to its event). Discipline/Event selects narrow the lists and pick the leaderboard's event.
 * Tiers come from domain/rankeds, never app points.
 */
export function useRankeds({ competitor, marks }, board) {
  const t = useT()
  const [open, setOpen] = useState(null)
  const [discipline, setDiscipline] = useState(null)
  const [eventId, setEventId] = useState(null)
  const inFilter = id => {
    const e = eventOf(id)
    return (!discipline || e.discipline === discipline) && (!eventId || e.id === eventId)
  }
  const pickDiscipline = id => {
    setDiscipline(id)
    setEventId(null)
  }
  const option = (id, label, active, pick) => ({ id: id ?? 'all', label, active, onPress: () => pick(id) })
  const ranks = eventRanks(marks)
  const top = topRanks(ranks)
  const main = top[0]
  const boardEvent =
    eventId ??
    topRanks(
      ranks.filter(r => inFilter(r.event.id)),
      1,
    )[0]?.event.id ??
    (discipline ? EVENTS.find(e => e.discipline === discipline).id : main?.event.id)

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
    boardEvent: boardEvent ?? EVENTS[0].id,
    disciplineLabel: t('board.filter.discipline'),
    disciplineOptions: [
      option(null, t('board.filter.allDisciplines'), !discipline, pickDiscipline),
      ...DISCIPLINES.map(d => option(d.id, t(`discipline.${d.id}`), discipline === d.id, pickDiscipline)),
    ],
    eventLabel: t('board.filter.event'),
    eventOptions: discipline && [
      option(null, t('board.filter.allEvents'), !eventId, setEventId),
      ...EVENTS.filter(e => e.discipline === discipline).map(e => option(e.id, e.label, eventId === e.id, setEventId)),
    ],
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
    friendsTitle: t('rankeds.friendsMarks'),
    boardsTitle: t('shelf.leaderboards'),
    disciplines: DISCIPLINES.filter(d => !discipline || d.id === discipline).map(d => {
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
        open: open === d.id || discipline === d.id,
        toggle: () => setOpen(o => (o === d.id ? null : d.id)),
        events: rows.filter(r => inFilter(r.event.id)).map(eventRow),
      }
    }),
    marks: marks
      .filter(m => inFilter(m.eventId))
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
    friends: friendsMarks(board.filter(e => inFilter(e.eventId))).map(m => ({
      id: m.id,
      href: `/rankeds/${m.event.id}`,
      avatar: m.athlete.avatar,
      name: m.athlete.name,
      title: `${m.event.label} · ${markValue(m.event, m.value)}`,
      date: shortDate(m.date),
      tier: m.tier.id,
    })),
  }
}
