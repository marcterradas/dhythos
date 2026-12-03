import { useState } from 'react'
import { DIVISIONS, categoryLabel, parseTime, potentialTier, STANDARDS_VERSION } from 'shared/domain/rankeds'
import { gapValue, markValue } from '@/ui/format'
import { useT } from '@/ui/i18n'

/**
 * Rank Calculator (brief §7.5): explore a hypothetical mark without submitting it. Live result after valid input.
 * defaults: { division, bodyweightKg } from the competitor (or the page filter).
 */
export function useRankCalculator(event, defaults) {
  const t = useT()
  const [division, setDivision] = useState(defaults.division)
  const [bodyweight, setBodyweight] = useState(defaults.bodyweightKg ? String(defaults.bodyweightKg) : '')
  const [value, setValue] = useState('')
  const strength = event.kind === 'strength'
  const touched = value.trim() !== ''
  const parsed = strength ? Number(value.replace(',', '.')) : parseTime(value)
  const res = touched
    ? potentialTier({
        eventId: event.id,
        division,
        bodyweightKg: Number(bodyweight.replace(',', '.')),
        value: parsed ?? NaN,
      })
    : null

  return {
    strength,
    divisions: DIVISIONS.map(d => ({
      id: d,
      label: t(`division.${d}`),
      active: d === division,
      onPress: () => setDivision(d),
    })),
    bodyweight,
    setBodyweight,
    value,
    setValue,
    overline: t('calc.title'),
    bodyweightLabel: t('calc.bodyweight'),
    valueLabel: t(strength ? 'calc.load' : 'calc.time'),
    valuePlaceholder: strength ? '57.5' : '24:30',
    error: res?.error ? t(`error.rank.${res.error}`) : null,
    result: res &&
      !res.error && {
        tier: res.tier.id,
        tierLabel: t('calc.potential', { tier: t(`tier.${res.tier.id}`) }),
        lines: [
          strength && [t('calc.category'), categoryLabel(res.group)],
          [
            t('calc.next'),
            res.next
              ? t('rankeds.tierAt', {
                  tier: t(`tier.${res.next.tier.id}`),
                  value: markValue(event, res.next.threshold),
                })
              : t('rankeds.topTier'),
          ],
          res.next && [t('calc.gap'), gapValue(event, res.next.gap)],
        ]
          .filter(Boolean)
          .map(([k, v]) => ({ k, v })),
      },
    disclaimer: t('calc.disclaimer', { version: STANDARDS_VERSION }),
  }
}
