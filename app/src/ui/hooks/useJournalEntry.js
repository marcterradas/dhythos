import { sportOf } from 'shared/domain/catalog'
import { parseYmd } from 'shared/domain/dates'
import { exerciseRow } from 'shared/domain/journal'
import { duration, longDate } from '@/ui/format'
import { useT } from '@/ui/i18n'

// One logged session, display-ready: meta line, a table of every exercise (sets, reps, kg, rest) and the button to
// its detail page. Totals and notes live on the detail page.
export function useJournalEntry(e) {
  const t = useT()
  /** @type {{ name: string, cells: { key: 'sets' | 'reps' | 'kg' | 'rest', value: string | number }[] }[]} */
  const exercises = (e.exercises ?? []).map(exerciseRow).map(r => ({
    name: r.name,
    cells: [
      { key: 'sets', value: r.sets },
      { key: 'reps', value: r.reps },
      { key: 'kg', value: r.weightKg ?? t('table.bodyweight') },
      { key: 'rest', value: r.restSec ? duration(r.restSec) : '—' },
    ],
  }))
  return {
    href: `/session/${e.id}`,
    openLabel: t('progress.openWorkout'),
    nameColumn: t('table.exercise'),
    /** @type {{ key: 'sets' | 'reps' | 'kg' | 'rest', label: string }[]} */
    columns: [
      { key: 'sets', label: t('stat.sets') },
      { key: 'reps', label: t('col.reps') },
      { key: 'kg', label: t('col.externalLoadKg') },
      { key: 'rest', label: t('col.rest') },
    ],
    exercises,
    meta: [
      longDate(parseYmd(e.date)),
      sportOf(e.sport) ? t(`sport.${e.sport}`) : e.sport,
      e.mood && t(`mood.${e.mood}`),
      e.source === 'manual' && t('entry.manual'),
    ]
      .filter(Boolean)
      .join(' · '),
  }
}
