import { useState } from 'react'
import { trend } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { exerciseGoal } from 'shared/domain/goals'
import { niceAxis } from 'shared/domain/progress'
import { getLocale, useT } from '@/ui/i18n'
import { rem, touch } from '@/ui/theme'

// A label every kilo when it fits: labelled lines sit LABEL_PX apart, so the chart grows with the range (MIN_H..MAX_H).
// Past MAX_LABELS lines the step rises (2.5, 5, 10 kg…) and faint 1 kg lines fill the gaps.
const LABEL_PX = rem(1.5)
const MIN_H = rem(10)
const MAX_H = rem(30)
const MAX_LABELS = Math.floor(MAX_H / LABEL_PX) + 1
const INSET = rem(0.5)
const STROKE = 2
// Above this many sessions only the selected point gets a dot, so the line stays readable.
const MAX_DOTS = 20

/** Style of a straight line from a to b ({ x, y } px), drawn as a rotated View (no SVG lib). */
export function segment(a, b) {
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  return {
    left: (a.x + b.x) / 2 - len / 2,
    top: (a.y + b.y) / 2 - STROKE / 2,
    width: len,
    transform: [{ rotate: `${Math.atan2(b.y - a.y, b.x - a.x)}rad` }],
  }
}
{
  const s = segment({ x: 0, y: 0 }, { x: 30, y: 40 })
  if (s.width !== 50 || s.left !== -10 || s.top !== 19) throw new Error('useExerciseProgress: segment')
}

const shortDate = d => new Intl.DateTimeFormat(getLocale(), { month: 'short', day: 'numeric' }).format(parseYmd(d))

// Exercise trend line chart: selected exercise, picked point, round reference lines (niceAxis) and the weight goal
// drawn as a line on the same scale, which stretches to fit the goal. Faint lines every 1 kg, labels on round values.
// Points are placed in px, so the chart measures its width (onLayout) before drawing the line.
// Opens on `initialId` (the selected day's first exercise), else the first exercise with a goal. The selection
// survives filter changes when the exercise is still in the series, else falls back to the first.
export function useExerciseProgress(series, goals, onGoal, initialId) {
  const t = useT()
  const [selectedId, setSelectedId] = useState(
    () => initialId ?? (series.find(e => exerciseGoal(goals, e.name)) ?? series[0]).id,
  )
  const [picked, setPicked] = useState(null)
  const [width, setWidth] = useState(0)
  const ex = series.find(e => e.id === selectedId) ?? series[0]
  const pts = ex.points
  const { diff, pct } = trend(pts)
  const goal = exerciseGoal(goals, ex.name)
  const values = [...pts.map(p => p.value), ...(goal ? [goal.target] : [])]
  const axis = niceAxis(values, MAX_LABELS)
  const H = Math.max(MIN_H, (axis.ticks.length - 1) * LABEL_PX)
  const kgPx = H / (axis.to - axis.from)
  const pctOf = v => ((v - axis.from) / (axis.to - axis.from)) * 100
  const y = v => `${pctOf(v)}%`
  const xy = (v, i) => ({
    x: pts.length === 1 ? width / 2 : INSET + (i / (pts.length - 1)) * (width - 2 * INSET),
    y: H * (1 - pctOf(v) / 100),
  })
  const dots = width ? pts.map((p, i) => xy(p.value, i)) : []
  const activeIdx = picked != null && picked < pts.length ? picked : pts.length - 1
  const active = pts[activeIdx]
  return {
    exercises: series.map(e => ({
      id: e.id,
      label: e.name,
      active: e.id === ex.id,
      onPress: () => {
        setSelectedId(e.id)
        setPicked(null)
      },
    })),
    exerciseLabel: t('progress.exerciseLabel'),
    sub: t('progress.topSub', { count: pts.length }),
    value: active.value,
    unit: ` ${ex.unit}`,
    delta: `${diff >= 0 ? '+' : ''}${diff}${ex.unit} (${pct}%)`,
    deltaTone: diff < 0 ? 'danger' : 'accent',
    height: H,
    ticks: axis.ticks.map(v => ({ key: v, bottom: y(v), label: `${v}` })),
    // ponytail: 1 kg minor lines are hidden when closer than 4px (huge ranges); upgrade: pick a minor step instead.
    minorTicks:
      kgPx >= rem(0.25)
        ? Array.from({ length: Math.floor(axis.to) - Math.ceil(axis.from) + 1 }, (_, i) => Math.ceil(axis.from) + i)
            .filter(v => !axis.ticks.includes(v))
            .map(v => ({ key: v, bottom: y(v) }))
        : [],
    goal: goal && {
      bottom: y(goal.target),
      label: t('goal.line', { kg: goal.target }),
    },
    legend: {
      bar: t('progress.legend.bar'),
      picked: t('progress.legend.picked'),
      goal: t('progress.legend.goal'),
    },
    goalAction: t(goal ? 'goal.edit' : 'goal.set'),
    editGoal: () => onGoal(goal ?? { type: 'load', exercise: ex.name }),
    onLayout: e => setWidth(e.nativeEvent.layout.width),
    segments: dots.slice(1).map((d, i) => ({ key: i, style: segment(dots[i], d) })),
    points: dots.map((d, i) => ({
      key: i,
      dot: { left: d.x, top: d.y },
      hit: { left: d.x - touch / 2 },
      active: i === activeIdx,
      showDot: i === activeIdx || pts.length <= MAX_DOTS,
      onPress: () => setPicked(picked === i ? null : i),
      label: `${shortDate(pts[i].date)}: ${pts[i].value}${ex.unit}`,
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
