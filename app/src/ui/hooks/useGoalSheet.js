import { useState } from 'react'
import { GOAL_DISTANCES, GOAL_SPORTS, GOAL_TYPES, blankGoalForm, goalForm } from 'shared/domain/goals'
import { getLocale, useT } from '@/ui/i18n'

const km = n => n.toLocaleString(getLocale(), { maximumFractionDigits: 1 })

/**
 * Goal form (brief §6.11): type, then only the fields that type needs. `goal` = {} for a new one.
 * Errors come back as codes from domain/goals validateGoal (via onSave) and are translated here.
 */
export function useGoalSheet(goal, { onSave, onStatus, onDelete }) {
  const t = useT()
  const editing = !!goal.id
  const [form, setForm] = useState(() => (editing ? goalForm(goal) : blankGoalForm()))
  const [errors, setErrors] = useState({})
  const [confirmDelete, setConfirmDelete] = useState(false)
  const set = patch => {
    setForm(f => ({ ...f, ...patch }))
    setErrors({})
  }
  const type = form.type
  const err = field => errors[field] && t(`error.goal.${field}.${errors[field]}`)
  return {
    title: t(editing ? 'goal.edit' : 'goal.newTitle'),
    types: GOAL_TYPES.map(id => ({
      id,
      label: t(`goal.type.${id}`),
      active: type === id,
      onPress: () => set({ type: id }),
    })),
    typeHint: t(`goal.hint.${type}`),
    field: key => ({ value: form[key], onChangeText: v => set({ [key]: v }), error: err(key) }),
    showExercise: type === 'load' || type === 'reps',
    showSport: type === 'distance' || type === 'time',
    showDistance: type === 'time',
    showTarget: type !== 'custom',
    showLabel: type === 'custom',
    targetLabel: t(`goal.target.${type}`),
    targetPlaceholder: type === 'time' ? '22:00' : '',
    targetKeyboard:
      type === 'time'
        ? 'numbers-and-punctuation'
        : type === 'load' || type === 'distance'
          ? 'decimal-pad'
          : 'number-pad',
    sports: GOAL_SPORTS.map(id => ({
      id,
      label: t(`sport.${id}`),
      active: form.sport === id,
      onPress: () => set({ sport: id }),
    })),
    distances: GOAL_DISTANCES.map(d => ({
      id: String(d),
      label: `${km(d)} km`,
      active: Number(form.distanceKm) === d,
      onPress: () => set({ distanceKm: String(d) }),
    })),
    save: async () => {
      const result = await onSave(form)
      if (result?.errors) setErrors(result.errors)
    },
    saveLabel: t('common.save'),
    cancelLabel: t('common.cancel'),
    editing,
    statusActions: !editing
      ? []
      : [
          goal.status === 'paused'
            ? { id: 'active', label: t('goal.resume'), onPress: () => onStatus('active') }
            : goal.status === 'active' && { id: 'paused', label: t('goal.pause'), onPress: () => onStatus('paused') },
          goal.type === 'custom' &&
            (goal.status === 'done'
              ? { id: 'active', label: t('goal.reopen'), onPress: () => onStatus('active') }
              : { id: 'done', label: t('goal.markDone'), onPress: () => onStatus('done') }),
        ].filter(Boolean),
    deleteLabel: t('goal.delete'),
    confirmDelete,
    askDelete: () => setConfirmDelete(true),
    cancelDelete: () => setConfirmDelete(false),
    deleteQ: t('goal.deleteQ'),
    deleteText: t('goal.deleteText'),
    onDelete,
  }
}
