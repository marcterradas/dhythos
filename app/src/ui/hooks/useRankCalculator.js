import { useState } from 'react'
import { DIVISIONS, categoryLabel, needsVideo, parseTime, potentialTier, STANDARDS_VERSION } from 'shared/domain/rankeds'
import { gapValue, markValue } from '@/ui/format'

/**
 * Rank Calculator (brief §7.5): explore a hypothetical mark without submitting it. Live result after valid input.
 * defaults: { division, bodyweightKg } from the competitor (or the page filter).
 */
export function useRankCalculator(event, defaults) {
  const [division, setDivision] = useState(defaults.division)
  const [bodyweight, setBodyweight] = useState(defaults.bodyweightKg ? String(defaults.bodyweightKg) : '')
  const [value, setValue] = useState('')
  const strength = event.kind === 'strength'
  const touched = value.trim() !== ''
  const parsed = strength ? Number(value.replace(',', '.')) : parseTime(value)
  const res = touched
    ? potentialTier({ eventId: event.id, division, bodyweightKg: Number(bodyweight.replace(',', '.')), value: parsed ?? NaN })
    : null

  return {
    strength,
    divisions: DIVISIONS.map(d => ({ id: d, active: d === division, onPress: () => setDivision(d) })),
    bodyweight, setBodyweight,
    value, setValue,
    valueLabel: strength ? 'Load (kg)' : 'Time (h:mm:ss or mm:ss)',
    valuePlaceholder: strength ? '57.5' : '24:30',
    error: res?.error ?? null,
    result: res && !res.error && {
      tier: res.tier.id,
      tierLabel: `Potential ${res.tier.label}`,
      lines: [
        strength && ['Category', categoryLabel(res.group)],
        ['Next threshold', res.next ? `${res.next.tier.label} at ${markValue(event, res.next.threshold)}` : 'Highest tier reached'],
        res.next && ['Improvement needed', gapValue(event, res.next.gap)],
        ['Verification', needsVideo(event, res.tier.id) ? 'Video + community review' : strength ? 'Self-reported (video optional)' : 'GPS-checked activity'],
      ].filter(Boolean).map(([k, v]) => ({ k, v })),
    },
    disclaimer: `Hypothetical, not an official mark. Standards ${STANDARDS_VERSION} (provisional).`,
  }
}
