import { useState } from 'react'
import { sportsIn } from 'shared/domain/journal'
import { change, exerciseSeries, periodStats, PERIODS } from 'shared/domain/progress'
import { parseYmd } from 'shared/domain/dates'
import { getLocale, useT } from '@/ui/i18n'

const number = (n, digits = 1) => n.toLocaleString(getLocale(), { maximumFractionDigits: digits })

/**
 * Progress tab (brief §6.10): period + sport filters over the real Journal, totals vs the period before,
 * and the per-exercise trend (its weight goal is drawn on the chart, see useExerciseProgress).
 */
export function useProgress({ entries, todayKey }, { onStart, onBrowse }) {
  const t = useT()
  const [period, setPeriod] = useState('30d')
  const [sport, setSport] = useState(null)
  const today = parseYmd(todayKey)
  const filter = { period, sport }
  const { current: c, previous: p } = periodStats(entries, filter, today)
  const hours = m => t('count.hours', { count: number(m / 60) })

  const delta = (now, before, fmt) => {
    const ch = change(now, before)
    if (!ch) return null
    if (ch.pct == null) return now ? t('progress.first') : null
    return `${ch.diff >= 0 ? '+' : '−'}${fmt(Math.abs(ch.diff))} (${ch.pct >= 0 ? '+' : ''}${ch.pct}%)`
  }
  const stat = (label, now, before, fmt) => ({ label, value: fmt(now), delta: p && delta(now, before, fmt) })

  return {
    periods: Object.keys(PERIODS).map(id => ({
      id,
      label: t(`progress.period.${id}`),
      active: period === id,
      onPress: () => setPeriod(id),
    })),
    sports: [
      { id: 'all', label: t('common.all'), active: !sport, onPress: () => setSport(null) },
      ...sportsIn(entries).map(id => ({
        id,
        label: t(`sport.${id}`),
        active: sport === id,
        onPress: () => setSport(id),
      })),
    ],
    empty: !c.sessions,
    emptyTitle: t('progress.emptyTitle'),
    emptyText: t('progress.emptyText'),
    startLabel: t('log.start'),
    browseLabel: t('progress.browse'),
    onStart,
    onBrowse,
    compareNote: p && t(`progress.vs.${period}`),
    stats: [
      stat(t('stat.sessions'), c.sessions, p?.sessions, n => number(n, 0)),
      stat(t('stat.time'), c.minutes, p?.minutes, hours),
      (c.km > 0 || p?.km > 0) && stat(t('stat.distance'), c.km, p?.km, n => `${number(n)} km`),
      (c.volumeKg > 0 || p?.volumeKg > 0) && stat(t('stat.volume'), c.volumeKg, p?.volumeKg, n => `${number(n, 0)} kg`),
    ].filter(Boolean),
    series: exerciseSeries(entries, filter, today),
  }
}
