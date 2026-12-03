import { useState } from 'react'
import { MODES, REST_OPTIONS, clock } from 'shared/domain/session'
import { MODE_LABEL, setLabel } from '@/ui/format'

// Column header per set field; weighted bodyweight says "+Kg" so added load is never read as total load.
const COL = {
  externalLoadKg: 'Kg',
  assistanceKg: 'Assist kg',
  reps: 'Reps',
  rpe: 'RPE',
  durationSec: 'Sec',
  distanceM: 'Metres',
}
const MODE_ORDER = Object.keys(MODE_LABEL)
const REST_CYCLE = [...REST_OPTIONS, 0]
const show = v => (v == null ? '' : String(v))

// One exercise of the active workout: collapse, rename, set notes, remove confirm, mode/rest cycling, display-ready rows.
// Mode only changes before anything is logged: it would change what logged numbers mean.
export function useExerciseCard({ exercise, focus, errors, onUpdate, onRemove, onCopyPrevious, onToggleSet }) {
  const [collapsed, setCollapsed] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [openNote, setOpenNote] = useState(null)
  const [confirmRemove, setConfirmRemove] = useState(false)

  const { sets, mode } = exercise
  const fields = MODES[mode]
  const doneCount = sets.filter(x => x.completed).length
  const done = sets.length > 0 && doneCount === sets.length
  const restText = exercise.restSec ? clock(exercise.restSec * 1000) : 'off'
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

    modeLabel: MODE_LABEL[mode],
    modeLocked: doneCount > 0,
    modeA11y: `Measured as ${MODE_LABEL[mode]}${doneCount ? '' : ', tap to change'}`,
    cycleMode: () =>
      !doneCount && onUpdate({ ...exercise, mode: MODE_ORDER[(MODE_ORDER.indexOf(mode) + 1) % MODE_ORDER.length] }),
    restLabel: `Rest ${restText}`,
    restA11y: `Rest timer ${restText}, tap to change`,
    cycleRest: () =>
      onUpdate({ ...exercise, restSec: REST_CYCLE[(REST_CYCLE.indexOf(exercise.restSec) + 1) % REST_CYCLE.length] }),

    columns: fields.map(f => ({
      key: f,
      rpe: f === 'rpe',
      label: f === 'externalLoadKg' && mode === 'weighted_bw' ? '+Kg' : COL[f],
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
        prevA11y: prev ? `Copy previous: ${prev}` : 'No previous set',
        copyPrev: () => onCopyPrevious(si),
        inputs: fields.map(f => ({
          key: f,
          rpe: f === 'rpe',
          value: show(set[f]),
          onChange: t => editSet(si, { [f]: t }),
          placeholder: f === 'reps' && set.target ? set.target : f === 'rpe' ? '—' : '',
          keyboard: f === 'reps' ? 'number-pad' : 'decimal-pad',
          error: !!err[f],
          a11y: `Set ${si + 1} ${COL[f]}`,
        })),
        toggle: () => onToggleSet(si),
        error: Object.values(err)[0] ?? null,
      }
    }),
    canRemoveLast: sets.length > 0 && !sets.at(-1).completed,
    confirmRemove,
    confirmText: `Remove with ${doneCount} completed set${doneCount === 1 ? '' : 's'}?`,
    keep: () => setConfirmRemove(false),
    remove: () => (doneCount && !confirmRemove ? setConfirmRemove(true) : onRemove()),
  }
}
