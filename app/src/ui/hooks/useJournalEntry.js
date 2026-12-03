import { MOODS, sportOf } from 'shared/domain/catalog'
import { formatMinutes } from 'shared/domain/journal'
import { SATISFACTION } from 'shared/domain/session'
import { parseYmd } from 'shared/domain/dates'
import { kg, longDate } from '@/ui/format'

// One logged session, display-ready: meta line + stats (missing fields skipped, never 0).
export function useJournalEntry(e) {
  const mood = MOODS.find(m => m.id === e.mood)
  return {
    href: `/session/${e.id}`,
    meta: [
      longDate(parseYmd(e.date)),
      sportOf(e.sport)?.label ?? e.sport,
      mood?.label,
      e.source === 'manual' && 'Manual',
    ]
      .filter(Boolean)
      .join(' · '),
    stats: [
      e.durationMin && ['Time', formatMinutes(e.durationMin)],
      e.distanceKm && ['Distance', `${e.distanceKm} km`],
      e.volumeKg && ['Volume', kg(e.volumeKg)],
      e.rpe && ['Effort', `${e.rpe}/10`],
      e.satisfaction && ['Felt', SATISFACTION[e.satisfaction - 1]],
      e.exercises?.length && ['Sets', e.exercises.reduce((a, x) => a + x.sets.length, 0)],
    ],
  }
}
