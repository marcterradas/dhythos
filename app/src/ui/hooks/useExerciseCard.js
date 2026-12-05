import { useState } from 'react'
import { MODES, setNumbers, toggleWarmup } from 'shared/domain/session'
import { colLabel, setLabel } from '@/ui/format'
import { useT } from '@/ui/i18n'

const show = v => (v == null ? '' : String(v))

// One exercise of the active workout: collapse, set notes/warm-up, display-ready rows.
// The plan itself (name, mode, rest, sets) is fixed during the workout: only the logged numbers change.
// `locked`: an exercise after the current one can't be logged yet (exercises go in order).
export function useExerciseCard({ exercise, current, locked, errors, onUpdate, onCopyPrevious, onToggleSet }) {
  const t = useT()
  const [collapsed, setCollapsed] = useState(false)
  const [openNote, setOpenNote] = useState(null)

  const { sets, mode } = exercise
  // ponytail: RPE hidden from the log for now (domain still accepts it). Upgrade: drop this filter.
  const fields = MODES[mode].filter(f => f !== 'rpe')
  const doneCount = sets.filter(x => x.completed).length
  const numbers = setNumbers(sets)
  const nextSet = current ? sets.findIndex(x => !x.completed) : -1
  const editSet = (si, patch) =>
    onUpdate({ ...exercise, sets: sets.map((x, i) => (i === si ? { ...x, ...patch } : x)) })

  return {
    done: sets.length > 0 && doneCount === sets.length,
    count: `${doneCount}/${sets.length}`,
    showBody: !collapsed,
    collapsed,
    toggleCollapsed: () => setCollapsed(c => !c),

    columns: fields.map(f => ({ key: f, label: colLabel(f, mode) })),
    rows: sets.map((set, si) => {
      const prev = setLabel(exercise.previous[si], mode)
      const err = errors[set.id] ?? {}
      return {
        key: set.id,
        n: numbers[si],
        warmup: numbers[si] === 'W',
        warmupLabel: t(numbers[si] === 'W' ? 'card.makeWorking' : 'card.makeWarmup'),
        toggleWarmup: () => onUpdate(toggleWarmup(exercise, si)),
        done: set.completed,
        current: si === nextSet,
        editable: !set.completed && !locked,
        hasNote: !!set.note,
        toggleNote: () => setOpenNote(o => (o === si ? null : si)),
        noteOpen: openNote === si,
        note: set.note,
        setNote: note => editSet(si, { note }),
        prev: prev ?? '—',
        hasPrev: !!prev,
        prevA11y: prev ? t('card.copyPrev', { set: prev }) : t('card.noPrev'),
        copyPrev: () => onCopyPrevious(si),
        inputs: fields.map(f => ({
          key: f,
          value: show(set[f]),
          onChange: v => editSet(si, { [f]: v }),
          placeholder: f === 'reps' && set.target ? set.target : '',
          keyboard: f === 'reps' ? 'number-pad' : 'decimal-pad',
          error: !!err[f],
          a11y: t('card.inputA11y', { n: si + 1, field: t(`col.${f}`) }),
        })),
        toggle: () => onToggleSet(si),
        error: Object.values(err)[0] ? t(`error.set.${Object.values(err)[0]}`) : null,
      }
    }),
  }
}
