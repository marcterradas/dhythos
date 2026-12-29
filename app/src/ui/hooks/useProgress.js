import { useState } from 'react'
import { sportsIn } from 'shared/domain/journal'
import { exerciseSeries, periodStats, PERIODS } from 'shared/domain/progress'
import { parseYmd } from 'shared/domain/dates'
import { useT } from '@/ui/i18n'

const norm = s => String(s).toLowerCase().trim()

/** Exercise names of a calendar day: planned routines (missed included), then what was logged (lower-case, no repeats). */
export const dayExercises = day => [
  ...new Set(
    [...day.planned, ...(day.missed ?? []), ...day.entries].flatMap(x => x.exercises ?? []).map(x => norm(x.name)),
  ),
]
{
  const day = {
    planned: [{ exercises: [{ name: 'Bench Press' }] }],
    entries: [{ exercises: [{ name: 'bench press' }, { name: 'Dips' }] }, {}],
  }
  if (dayExercises(day).join() !== 'bench press,dips') throw new Error('useProgress: dayExercises')
}

/**
 * Progress section of the Journal (brief §6.10): period + sport filters over the real Journal and the per-exercise
 * trend. The selected calendar day's exercises come first, so a push day opens on its first push exercise.
 */
export function useProgress({ entries, todayKey }, day) {
  const t = useT()
  const [period, setPeriod] = useState('30d')
  const [sport, setSport] = useState(null)
  const today = parseYmd(todayKey)
  const filter = { period, sport }
  const { current: c } = periodStats(entries, filter, today)
  const focus = dayExercises(day)
  const rank = e => (focus.includes(norm(e.name)) ? focus.indexOf(norm(e.name)) : focus.length)
  const series = exerciseSeries(entries, filter, today).sort((a, b) => rank(a) - rank(b))

  return {
    title: t('progress.exercise'),
    periodLabel: t('progress.periodLabel'),
    sportLabel: t('progress.sportLabel'),
    periods: Object.keys(PERIODS).map(id => ({
      id,
      label: t(`progress.period.${id}`),
      active: period === id,
      onPress: () => setPeriod(id),
    })),
    sports: [
      { id: 'all', label: t('progress.allSports'), active: !sport, onPress: () => setSport(null) },
      ...sportsIn(entries).map(id => ({
        id,
        label: t(`sport.${id}`),
        active: sport === id,
        onPress: () => setSport(id),
      })),
    ],
    isNew: !entries.length,
    emptyText: !c.sessions && t('progress.emptyTitle'),
    series,
    /** Opens on the day's first exercise when it has data. */
    initialId: series.find(e => focus.includes(norm(e.name)))?.id,
  }
}
