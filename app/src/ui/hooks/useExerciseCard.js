import { useState } from 'react'
import {
  LOAD_FIELD,
  LOAD_STEP,
  MODES,
  REST_OPTIONS,
  clock,
  setNumbers,
  shiftLoad,
  toggleWarmup,
} from 'shared/domain/session'
import { MODES_ORDER, colLabel, modeLabel, setLabel } from '@/ui/format'
import { useT } from '@/ui/i18n'

const REST_CYCLE = [...REST_OPTIONS, 0]
const show = v => (v == null ? '' : String(v))

// One exercise of the active workout: collapse, rename, set notes/warm-up, remove/replace confirm, mode/rest cycling,
// ±2.5 kg on the sets still to do, display-ready rows.
// Mode only changes before anything is logged: it would change what logged numbers mean.
export function useExerciseCard({
  exercise,
  focus,
  errors,
  onUpdate,
  onRemove,
  onReplace,
  onCopyPrevious,
  onToggleSet,
}) {
  const t = useT()
  const [collapsed, setCollapsed] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [openNote, setOpenNote] = useState(null)
  const [confirm, setConfirm] = useState(null) // 'remove' | 'replace' | null

  const { sets, mode } = exercise
  const fields = MODES[mode]
  const doneCount = sets.filter(x => x.completed).length
  const done = sets.length > 0 && doneCount === sets.length
  const restText = exercise.restSec ? clock(exercise.restSec * 1000) : t('card.restOff')
  const numbers = setNumbers(sets)
  const loadField = LOAD_FIELD[mode]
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
      label: colLabel(f, mode),
    })),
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
    loadStep: loadField && sets.some(x => !x.completed) && `${LOAD_STEP}`,
    lighter: () => onUpdate(shiftLoad(exercise, -LOAD_STEP)),
    heavier: () => onUpdate(shiftLoad(exercise, LOAD_STEP)),
    lighterA11y: t('card.lighter', { kg: LOAD_STEP }),
    heavierA11y: t('card.heavier', { kg: LOAD_STEP }),
    confirming: !!confirm,
    confirmText: t(confirm === 'replace' ? 'card.confirmReplace' : 'card.confirmRemove', { count: doneCount }),
    confirmAction: t(confirm === 'replace' ? 'card.replace' : 'common.remove'),
    confirmed: () => {
      setConfirm(null)
      if (confirm === 'replace') onReplace()
      else onRemove()
    },
    keep: () => setConfirm(null),
    remove: () => (doneCount ? setConfirm('remove') : onRemove()),
    replace: () => (doneCount ? setConfirm('replace') : onReplace()),
  }
}
