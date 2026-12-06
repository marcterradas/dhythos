import { useState } from 'react'
import { MODES, clock, setNumbers, setTimes, toggleWarmup } from 'shared/domain/session'
import { colLabel } from '@/ui/format'
import { useT } from '@/ui/i18n'

const show = v => (v == null ? '' : String(v))

// One exercise of the active workout: collapse, set notes/warm-up, display-ready rows.
// The plan itself (name, mode, rest, sets) is fixed during the workout: only the logged numbers change.
// `locked`: an exercise after the current one can't be logged yet (exercises go in order).
// Time column: how long each set took (live for the set in progress); a rest line between done sets.
// `onEditSet` = a finished workout's card: read-only, each set with an edit button; `editingSet` = the set being edited
// (values editable, ✓ saves it, or remove / cancel).
export function useExerciseCard({
  exercise,
  current,
  locked,
  errors,
  onUpdate,
  onToggleSet,
  now,
  liveStart,
  editingSet = null,
  onEditSet,
  onSaveSet,
  onCancelSet,
  onRemoveSet,
}) {
  const logged = !!onEditSet

  const t = useT()
  const [collapsed, setCollapsed] = useState(false)
  const [openNote, setOpenNote] = useState(null)

  const { sets, mode } = exercise
  // ponytail: RPE hidden from the log for now (domain still accepts it). Upgrade: drop this filter.
  const fields = MODES[mode].filter(f => f !== 'rpe')
  const doneCount = sets.filter(x => x.completed).length
  const numbers = setNumbers(sets)
  const nextSet = current ? sets.findIndex(x => !x.completed) : -1
  const times = setTimes(sets)
  // ponytail: timed / distance sets already log their duration, so no time column there.
  const timed = !fields.includes('durationSec')
  const timeOf = si =>
    times[si].work != null ? clock(times[si].work) : si === nextSet && liveStart != null ? clock(now - liveStart) : ''
  const editSet = (si, patch) =>
    onUpdate({ ...exercise, sets: sets.map((x, i) => (i === si ? { ...x, ...patch } : x)) })

  return {
    done: sets.length > 0 && doneCount === sets.length,
    count: `${doneCount}/${sets.length}`,
    showBody: !collapsed,
    collapsed,
    toggleCollapsed: () => setCollapsed(c => !c),

    columns: fields.map(f => ({ key: f, label: colLabel(f, mode) })),
    showTime: timed && (!logged || times.some(x => x.work != null)),
    rows: sets.map((set, si) => {
      const err = errors[set.id] ?? {}
      return {
        key: set.id,
        n: numbers[si],
        warmup: numbers[si] === 'W',
        warmupLabel: t(numbers[si] === 'W' ? 'card.makeWorking' : 'card.makeWarmup'),
        toggleWarmup: () => onUpdate(toggleWarmup(exercise, si)),
        done: set.completed && editingSet !== si,
        current: si === nextSet,
        time: timeOf(si),
        rest: times[si].restBefore != null && t('card.rest', { time: clock(times[si].restBefore) }),
        editable: logged ? editingSet === si : !set.completed && !locked,
        hasNote: !!set.note,
        toggleNote: !logged || editingSet === si ? () => setOpenNote(o => (o === si ? null : si)) : undefined,
        noteOpen: openNote === si && (!logged || editingSet === si),
        note: set.note,
        setNote: note => editSet(si, { note }),
        inputs: fields.map(f => ({
          key: f,
          value: show(set[f]),
          onChange: v => editSet(si, { [f]: v }),
          placeholder: show(exercise.previous[si]?.[f]) || (f === 'reps' && set.target ? set.target : ''),
          keyboard: f === 'reps' ? 'number-pad' : 'decimal-pad',
          error: !!err[f],
          a11y: t('card.inputA11y', { n: si + 1, field: t(`col.${f}`) }),
        })),
        toggle: logged ? undefined : () => onToggleSet(si),
        logged,
        editing: editingSet === si,
        edit: () => onEditSet(si),
        editA11y: t('session.editSet', { n: numbers[si], name: exercise.name }),
        save: onSaveSet,
        saveA11y: t('session.saveSet', { n: numbers[si] }),
        cancel: onCancelSet,
        remove: () => onRemoveSet(si),
        error: Object.values(err)[0] ? t(`error.set.${Object.values(err)[0]}`) : null,
      }
    }),
  }
}
