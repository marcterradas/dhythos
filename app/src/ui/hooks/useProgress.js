import { useState } from 'react'
import { sportsIn } from 'shared/domain/journal'
import { change, exerciseSeries, periodStats, PERIODS } from 'shared/domain/progress'
import { goalProgress, sortGoals } from 'shared/domain/goals'
import { parseYmd } from 'shared/domain/dates'
import { duration, shortDate } from '@/ui/format'
import { getLocale, useT } from '@/ui/i18n'

const number = (n, digits = 1) => n.toLocaleString(getLocale(), { maximumFractionDigits: digits })

/**
 * Progress tab (brief §6.10): period + sport filters over the real Journal, totals vs the period before,
 * per-exercise trend, and goals with progress derived from the same entries.
 */
export function useProgress({ entries, goals, todayKey }, { onGoal, onStart, onBrowse }) {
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

  const goalRow = g => {
    const r = goalProgress(g, entries, today)
    const fmt = v =>
      g.type === 'time'
        ? duration(v)
        : g.type === 'load'
          ? `${number(v)} kg`
          : g.type === 'distance'
            ? `${number(v)} km`
            : number(v)
    return {
      id: g.id,
      title: goalTitle(g, t),
      progress: r.current == null && g.type !== 'custom' ? t('goal.nothingYet') : goalStatus(g, r, fmt, t),
      due: g.dueDate && t('goal.due', { date: shortDate(g.dueDate) }),
      paused: g.status === 'paused',
      pct: Math.round(r.progress * 100),
      width: `${Math.round(r.progress * 100)}%`,
      reached: r.reached,
      onPress: () => onGoal(g),
    }
  }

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
    goalsMeta: t('progress.active', { count: goals.filter(g => g.status === 'active').length }),
    goals: sortGoals(goals).map(goalRow),
    newGoal: t('goal.new'),
    onNewGoal: () => onGoal({}),
  }
}

/** "4 sessions a week", "Bench Press 110 kg", "Running 5 km under 22:00", or the athlete's own words. */
export function goalTitle(g, t) {
  if (g.type === 'custom') return g.label
  const vars = {
    count: g.target,
    target: g.type === 'time' ? duration(g.target) : number(g.target),
    exercise: g.exercise,
    sport: g.sport && t(`sport.${g.sport}`),
    distance: g.distanceKm && number(g.distanceKm),
  }
  return t(`goal.title.${g.type}`, vars)
}

const goalStatus = (g, r, fmt, t) => {
  if (g.type === 'custom') return t(r.reached ? 'goal.done' : 'goal.manual')
  if (r.reached) return t('goal.reached', { current: fmt(r.current) })
  return t(`goal.status.${g.type}`, { current: fmt(r.current), target: fmt(g.target), remaining: fmt(r.remaining) })
}
