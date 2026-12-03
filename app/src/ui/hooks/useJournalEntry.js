import { sportOf } from 'shared/domain/catalog'
import { formatMinutes } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { kg, longDate } from '@/ui/format'
import { useT } from '@/ui/i18n'

// One logged session, display-ready: meta line + stats (missing fields skipped, never 0).
export function useJournalEntry(e) {
  const t = useT()
  return {
    href: `/session/${e.id}`,
    meta: [
      longDate(parseYmd(e.date)),
      sportOf(e.sport) ? t(`sport.${e.sport}`) : e.sport,
      e.mood && t(`mood.${e.mood}`),
      e.source === 'manual' && t('entry.manual'),
    ]
      .filter(Boolean)
      .join(' · '),
    stats: [
      e.durationMin && [t('stat.time'), formatMinutes(e.durationMin)],
      e.distanceKm && [t('stat.distance'), `${e.distanceKm} km`],
      e.volumeKg && [t('stat.volume'), kg(e.volumeKg)],
      e.rpe && [t('stat.effort'), `${e.rpe}/10`],
      e.satisfaction && [t('stat.felt'), t(`felt.${e.satisfaction}`)],
      e.exercises?.length && [t('stat.sets'), e.exercises.reduce((a, x) => a + x.sets.length, 0)],
    ],
  }
}
