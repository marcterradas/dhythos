import { useState } from 'react'
import { formatMinutes } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { kg, longDate, signed } from '@/ui/format'
import { useT } from '@/ui/i18n'

// Finish review: display-ready summary + the optional feedback form (satisfaction, private note).
export function useFinishReview(s, saving, onSave) {
  const t = useT()
  const [satisfaction, setSatisfaction] = useState(null)
  const [reflection, setReflection] = useState('')
  const missed = s.totalSets - s.doneSets
  const showVsLast = !!s.previous && s.previous.volumeKg > 0 && s.volumeKg > 0
  return {
    nothingDone: !s.doneSets,
    stats: [
      [t('stat.time'), formatMinutes(s.durationMin)],
      [t('stat.sets'), `${s.doneSets}/${s.totalSets}`],
      s.volumeKg > 0 && [t('stat.volume'), kg(s.volumeKg)],
    ],
    rows: s.rows.map(r => ({ ...r, setsLabel: t('count.sets', { count: r.sets }) })),
    showNotes: s.prs.length > 0 || !!s.previous,
    prs: s.prs.length ? t('finish.prs', { names: s.prs.join(', ') }) : null,
    vsLast: showVsLast
      ? t('finish.vsLast', {
          date: longDate(parseYmd(s.previous.date)),
          delta: signed(s.volumeKg - s.previous.volumeKg, ' kg'),
        })
      : null,
    missed: missed > 0 ? t('finish.missed', { count: missed }) : null,
    feelings: [1, 2, 3, 4, 5].map((n, i) => ({
      label: t(`felt.${n}`),
      active: satisfaction === i + 1,
      onPress: () => setSatisfaction(v => (v === i + 1 ? null : i + 1)),
    })),
    reflection,
    setReflection,
    saveLabel: t(saving ? 'finish.saving' : missed > 0 ? 'finish.saveCompleted' : 'finish.save'),
    save: () => onSave({ satisfaction, reflection }),
  }
}
