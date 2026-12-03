import { useState } from 'react'
import { trend } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { exerciseGoal } from 'shared/domain/goals'
import { niceAxis } from 'shared/domain/progress'
import { getLocale, useT } from '@/ui/i18n'

const shortDate = d => new Intl.DateTimeFormat(getLocale(), { month: 'short', day: 'numeric' }).format(parseYmd(d))

// Exercise trend chart: selected exercise, picked bar, round reference lines (niceAxis), the current weight
// (latest session) and the weight goal drawn as lines on the same scale, which stretches to fit the goal.
// The selection survives filter changes when the exercise is still in the series, else falls back to the first.
export function useExerciseProgress(series, goals, onGoal) {
  const t = useT()
  const [selectedId, setSelectedId] = useState(series[0].id)
  const [picked, setPicked] = useState(null)
  const ex = series.find(e => e.id === selectedId) ?? series[0]
  const pts = ex.points
  const { diff, pct } = trend(pts)
  const goal = exerciseGoal(goals, ex.name)
  const values = [...pts.map(p => p.value), ...(goal ? [goal.target] : [])]
  const axis = niceAxis(values)
  const y = v => `${((v - axis.from) / (axis.to - axis.from)) * 100}%`
  const current = pts.at(-1).value
  const best = Math.max(...pts.map(p => p.value))
  const activeIdx = picked != null && picked < pts.length ? picked : pts.length - 1
  const active = pts[activeIdx]
  return {
    chips: series.map(e => ({
      id: e.id,
      label: e.name,
      active: e.id === ex.id,
      onPress: () => {
        setSelectedId(e.id)
        setPicked(null)
      },
    })),
    name: ex.name,
    sub: t('progress.topSub', { count: pts.length }),
    value: active.value,
    unit: ` ${ex.unit}`,
    delta: `${diff >= 0 ? '+' : ''}${diff}${ex.unit} (${pct}%)`,
    deltaTone: diff < 0 ? 'danger' : 'accent',
    ticks: axis.ticks.map(v => ({ key: v, bottom: y(v), label: `${v}` })),
    current: { bottom: y(current), label: t('progress.current', { kg: current }) },
    goal: goal && {
      bottom: y(goal.target),
      label: t('goal.line', { kg: goal.target }),
      status: best >= goal.target ? t('goal.reached') : t('goal.toGo', { kg: goal.target - best }),
      reached: best >= goal.target,
    },
    goalAction: t(goal ? 'goal.edit' : 'goal.set'),
    editGoal: () => onGoal(goal ?? { type: 'load', exercise: ex.name }),
    bars: pts.map((p, i) => ({
      key: i,
      height: y(p.value),
      active: i === activeIdx,
      onPress: () => setPicked(picked === i ? null : i),
      label: `${shortDate(p.date)}: ${p.value}${ex.unit}`,
    })),
    from: shortDate(pts[0].date),
    to: shortDate(pts.at(-1).date),
    caption: t('progress.caption', {
      date: shortDate(active.date),
      top: `${active.value} × ${active.topReps}`,
      e1rm: active.e1rm,
    }),
    openHref: `/session/${active.entryId}`,
    openLabel: t('progress.openWorkout'),
  }
}
