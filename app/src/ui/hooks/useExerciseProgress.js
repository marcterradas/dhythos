import { useState } from 'react'
import { trend } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { getLocale, useT } from '@/ui/i18n'

const shortDate = d => new Intl.DateTimeFormat(getLocale(), { month: 'short', day: 'numeric' }).format(parseYmd(d))

// Exercise trend chart: selected exercise + picked bar. The lowest bar keeps a 15% stub so it stays visible.
// The selection survives filter changes when the exercise is still in the series, else falls back to the first.
export function useExerciseProgress(series) {
  const t = useT()
  const [selectedId, setSelectedId] = useState(series[0].id)
  const [picked, setPicked] = useState(null)
  const ex = series.find(e => e.id === selectedId) ?? series[0]
  const pts = ex.points
  const { min, max, span, diff, pct } = trend(pts)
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
    sub: t('progress.e1rmSub', { count: pts.length }),
    value: active.value,
    unit: ` ${ex.unit}`,
    delta: `${diff >= 0 ? '+' : ''}${diff}${ex.unit} (${pct}%)`,
    deltaTone: diff < 0 ? 'danger' : 'accent',
    max: `${max}${ex.unit}`,
    bars: pts.map((p, i) => ({
      key: i,
      height: `${15 + ((p.value - min) / span) * 85}%`,
      active: i === activeIdx,
      onPress: () => setPicked(picked === i ? null : i),
      label: `${shortDate(p.date)}: ${p.value}${ex.unit}`,
    })),
    from: shortDate(pts[0].date),
    to: shortDate(pts.at(-1).date),
    caption: t('progress.caption', {
      date: shortDate(active.date),
      value: active.value,
      top: `${active.topKg} × ${active.topReps}`,
    }),
    openHref: `/session/${active.entryId}`,
    openLabel: t('progress.openWorkout'),
  }
}
