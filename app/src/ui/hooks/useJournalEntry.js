import { sportOf } from 'shared/domain/catalog'
import { parseYmd } from 'shared/domain/dates'
import { isWorking } from 'shared/domain/session'
import { duration, longDate } from '@/ui/format'
import { useT } from '@/ui/i18n'

const repsOf = (s, mode) =>
  mode === 'timed'
    ? s.durationSec && `${s.durationSec}s`
    : mode === 'distance'
      ? s.distanceKm && `${s.distanceKm} km`
      : s.reps

/** A logged exercise as one table row: working sets, reps (or a range), heaviest load, rest between sets. */
export function exerciseRow(ex) {
  const sets = ex.sets.filter(isWorking)
  const reps = [...new Set(sets.map(s => repsOf(s, ex.mode)).filter(v => v != null && v !== ''))]
  const nums = reps.map(Number)
  const range = nums.every(Number.isFinite) && reps.length > 1 ? `${Math.min(...nums)}-${Math.max(...nums)}` : reps[0]
  return {
    name: ex.name,
    sets: sets.length,
    reps: range ?? '—',
    weightKg: Math.max(0, ...sets.map(s => s.externalLoadKg || 0)) || null,
    restSec: ex.restSec,
  }
}
{
  const r = exerciseRow({
    name: 'Bench',
    mode: 'loaded',
    restSec: 90,
    sets: [
      { type: 'warmup', reps: 12, externalLoadKg: 40 },
      { reps: 8, externalLoadKg: 90 },
      { reps: 5, externalLoadKg: 100 },
    ],
  })
  if (r.sets !== 2 || r.reps !== '5-8' || r.weightKg !== 100 || r.restSec !== 90)
    throw new Error('useJournalEntry: exerciseRow')
}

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
