import { useState } from 'react'
import { SATISFACTION } from 'shared/domain/session'
import { formatMinutes } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { kg, longDate, signed } from '@/ui/format'

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

// Finish review: display-ready summary + the optional feedback form (satisfaction, private note).
export function useFinishReview(s, saving, onSave) {
  const [satisfaction, setSatisfaction] = useState(null)
  const [reflection, setReflection] = useState('')
  const missed = s.totalSets - s.doneSets
  const showVsLast = !!s.previous && s.previous.volumeKg > 0 && s.volumeKg > 0
  return {
    nothingDone: !s.doneSets,
    stats: [
      ['Time', formatMinutes(s.durationMin)],
      ['Sets', `${s.doneSets}/${s.totalSets}`],
      s.volumeKg > 0 && ['Volume', kg(s.volumeKg)],
    ],
    rows: s.rows.map(r => ({ ...r, setsLabel: plural(r.sets, 'set', 'sets') })),
    showNotes: s.prs.length > 0 || !!s.previous,
    prs: s.prs.length ? `New best estimated 1RM: ${s.prs.join(', ')}` : null,
    vsLast: showVsLast
      ? `Volume vs last time (${longDate(parseYmd(s.previous.date))}): ${signed(s.volumeKg - s.previous.volumeKg, ' kg')}`
      : null,
    missed:
      missed > 0
        ? `${missed} planned set${missed === 1 ? ' was' : 's were'} not done. Only completed sets are saved.`
        : null,
    feelings: SATISFACTION.map((label, i) => ({
      label,
      active: satisfaction === i + 1,
      onPress: () => setSatisfaction(v => (v === i + 1 ? null : i + 1)),
    })),
    reflection,
    setReflection,
    saveLabel: saving ? 'Saving…' : missed > 0 ? 'Save completed sets' : 'Save workout',
    save: () => onSave({ satisfaction, reflection }),
  }
}
