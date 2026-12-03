import { useState } from 'react'
import { MODES, REST_OPTIONS, clock } from 'shared/domain/session'
import { MODES_ORDER, modeLabel, setLabel } from '@/ui/format'
import { useT } from '@/ui/i18n'

// Column header per set field (`col.<field>`); weighted bodyweight says "+Kg" so added load is never read as total load.
const REST_CYCLE = [...REST_OPTIONS, 0]
const show = v => (v == null ? '' : String(v))

// One exercise of the active workout: collapse, rename, set notes, remove confirm, mode/rest cycling, display-ready rows.
// Mode only changes before anything is logged: it would change what logged numbers mean.
export function useExerciseCard({ exercise, focus, errors, onUpdate, onRemove, onCopyPrevious, onToggleSet }) {
  const t = useT()
  const [collapsed, setCollapsed] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [openNote, setOpenNote] = useState(null)
  const [confirmRemove, setConfirmRemove] = useState(false)

  const { sets, mode } = exercise
  const fields = MODES[mode]
  const doneCount = sets.filter(x => x.completed).length
  const done = sets.length > 0 && doneCount === sets.length
  const restText = exercise.restSec ? clock(exercise.restSec * 1000) : t('card.restOff')
  const editSet = (si, patch) =>
    onUpdate({ ...exercise, sets: sets.map((x, i) => (i === si ? { ...x, ...patch } : x)) })

  return {
    done,
    count: `${doneCount}/${sets.length}`,
    showBody: focus || !collapsed,
    collapsed,
    toggleCollapsed: () => setCollapsed(c => !c),
    editingName,
    startRename: () => setEditingName(true),
    endRename: () => setEditingName(false),
    rename: name => onUpdate({ ...exercise, name }),

    modeLabel: modeLabel(mode),
    modeLocked: doneCount > 0,
    modeA11y: t(doneCount ? 'card.measuredAs' : 'card.measuredAsChange', { mode: modeLabel(mode) }),
    cycleMode: () =>
      !doneCount && onUpdate({ ...exercise, mode: MODES_ORDER[(MODES_ORDER.indexOf(mode) + 1) % MODES_ORDER.length] }),
    restLabel: t('card.rest', { time: restText }),
    restA11y: t('card.restA11y', { time: restText }),
    cycleRest: () =>
      onUpdate({ ...exercise, restSec: REST_CYCLE[(REST_CYCLE.indexOf(exercise.restSec) + 1) % REST_CYCLE.length] }),

    columns: fields.map(f => ({
      key: f,
      rpe: f === 'rpe',
      label: t(f === 'externalLoadKg' && mode === 'weighted_bw' ? 'col.addedKg' : `col.${f}`),
    })),
    rows: sets.map((set, si) => {
      const prev = setLabel(exercise.previous[si], mode)
      const err = errors[set.id] ?? {}
      return {
        key: set.id,
        n: si + 1,
        done: set.completed,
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
          rpe: f === 'rpe',
          value: show(set[f]),
          onChange: v => editSet(si, { [f]: v }),
          placeholder: f === 'reps' && set.target ? set.target : f === 'rpe' ? '—' : '',
          keyboard: f === 'reps' ? 'number-pad' : 'decimal-pad',
          error: !!err[f],
          a11y: t('card.inputA11y', { n: si + 1, field: t(`col.${f}`) }),
        })),
        toggle: () => onToggleSet(si),
        error: Object.values(err)[0] ? t(`error.set.${Object.values(err)[0]}`) : null,
      }
    }),
    canRemoveLast: sets.length > 0 && !sets.at(-1).completed,
    confirmRemove,
    confirmText: t('card.confirmRemove', { count: doneCount }),
    keep: () => setConfirmRemove(false),
    remove: () => (doneCount && !confirmRemove ? setConfirmRemove(true) : onRemove()),
  }
}
