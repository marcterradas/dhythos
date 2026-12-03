import { useState } from 'react'
import { goalForm } from 'shared/domain/goals'
import { useT } from '@/ui/i18n'

/**
 * Goal form (brief §6.11): only the target. The kind is fixed by where it was opened: weekly from Saved,
 * load from an exercise chart (`goal` = { type: 'load', exercise } when new). Errors come back as codes
 * from domain/goals validateGoal (via onSave) and are translated here.
 */
export function useGoalSheet(goal, { onSave, onDelete }) {
  const t = useT()
  const [form, setForm] = useState(() => goalForm(goal))
  const [errors, setErrors] = useState({})
  const [confirmDelete, setConfirmDelete] = useState(false)
  const load = form.type === 'load'
  return {
    title: load ? t('goal.exerciseTitle', { exercise: form.exercise }) : t('goal.weeklyTitle'),
    hint: t(`goal.hint.${form.type}`),
    target: {
      label: t(`goal.target.${form.type}`),
      value: form.target,
      onChangeText: v => {
        setForm(f => ({ ...f, target: v }))
        setErrors({})
      },
      error: errors.target && t(`error.goal.target.${errors.target}`),
      keyboardType: load ? 'decimal-pad' : 'number-pad',
    },
    save: async () => {
      const result = await onSave(form)
      if (result?.errors) setErrors(result.errors)
    },
    editing: !!goal.id,
    confirmDelete,
    askDelete: () => setConfirmDelete(true),
    cancelDelete: () => setConfirmDelete(false),
    onDelete,
  }
}
