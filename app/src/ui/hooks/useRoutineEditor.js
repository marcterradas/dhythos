import { useCallback, useState } from 'react'
import { router } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import { REST_STEPS, blankRoutine, validateRoutine } from 'shared/domain/plan'
import { recentExercises } from 'shared/domain/exercises'
import { SPORT_TYPES } from 'shared/domain/catalog'
import { clock } from 'shared/domain/session'
import { useT } from '@/ui/i18n'

async function loadEditor(id) {
  const [routine, exercises, history] = await Promise.all([
    id === 'new' ? null : api.getRoutine(id),
    api.getExercises(),
    api.getJournal(),
  ])
  return { routine, exercises, recent: recentExercises(history) }
}

const toForm = r => ({
  ...r,
  durationMin: String(r.durationMin),
  exercises: r.exercises.map(x => ({ ...x, restSec: x.restSec ?? 90 })),
})
const fromForm = f => ({ ...f, durationMin: Number(f.durationMin) || 0 })
const done = () => (router.canGoBack() ? router.back() : router.replace('/journal?saved=routines'))

// Create / edit a routine (brief §6.9): name, sport, duration, notes, ordered exercises with sets, target and rest.
// Saving changes only the template: logged workouts and a running copy are untouched.
export function useRoutineEditor(id) {
  const t = useT()
  const isNew = id === 'new'
  const { data, reload } = useLoad(useCallback(() => loadEditor(id), [id]))
  const [form, setForm] = useState(null)
  const [showErrors, setShowErrors] = useState(false)
  const [picking, setPicking] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saving, setSaving] = useState(false)

  if (data && !form && (isNew || data.routine)) setForm(toForm(data.routine ?? blankRoutine()))

  const missing = !!data && !isNew && !data.routine
  if (!data || missing || !form) return { loading: !missing, missing }

  const codes = showErrors ? validateRoutine(fromForm(form)) : {}
  const errors = Object.fromEntries(
    Object.entries(codes).map(([k, c]) => [k, t(`error.routine.${k.startsWith('exercises.') ? 'line' : k}.${c}`)]),
  )
  const set = patch => setForm(f => ({ ...f, ...patch }))
  const setEx = (i, patch) => set({ exercises: form.exercises.map((x, j) => (j === i ? { ...x, ...patch } : x)) })
  const move = (i, d) => {
    const list = [...form.exercises]
    ;[list[i], list[i + d]] = [list[i + d], list[i]]
    set({ exercises: list })
  }

  return {
    title: t(isNew ? 'routine.new' : 'routine.edit'),
    isNew,
    form,
    field: key => ({ value: form[key], onChangeText: v => set({ [key]: v }) }),
    errors,
    fromLabel: form.from ? t('routine.imported', { name: form.from.name }) : null,
    sports: SPORT_TYPES.map(s => ({
      id: s.id,
      label: t(`sport.${s.id}`),
      active: form.sport === s.id,
      onPress: () => set({ sport: s.id }),
    })),
    lines: form.exercises.map((x, i) => ({
      key: x.id ?? `${x.name}-${i}`,
      name: x.name,
      sets: t('count.sets', { count: x.sets }),
      less: () => setEx(i, { sets: Math.max(1, x.sets - 1) }),
      more: () => setEx(i, { sets: Math.min(20, x.sets + 1) }),
      reps: x.reps,
      setReps: reps => setEx(i, { reps }),
      rest: x.restSec ? t('card.rest', { time: clock(x.restSec * 1000) }) : t('routine.restOff'),
      cycleRest: () => setEx(i, { restSec: REST_STEPS[(REST_STEPS.indexOf(x.restSec) + 1) % REST_STEPS.length] }),
      up: i > 0 ? () => move(i, -1) : null,
      down: i < form.exercises.length - 1 ? () => move(i, 1) : null,
      remove: () => set({ exercises: form.exercises.filter((_, j) => j !== i) }),
      error: errors[`exercises.${i}`] ?? null,
    })),
    noExercises: !form.exercises.length,
    picker: {
      visible: picking,
      onClose: () => setPicking(false),
      exercises: data.exercises,
      recent: data.recent,
      onAdd: list => {
        set({
          exercises: [
            ...form.exercises,
            ...list.map(e => ({ name: e.name, mode: e.mode, sets: 3, reps: '', restSec: 90 })),
          ],
        })
        setPicking(false)
      },
      onCreate: async f => {
        const created = await api.createExercise(f)
        reload()
        return created
      },
      onEdit: async ({ id, ...f }) => {
        await api.updateExercise(id, f)
        reload()
      },
      onToggleFavorite: async exId => {
        await api.toggleFavoriteExercise(exId)
        reload()
      },
    },
    openPicker: () => setPicking(true),
    saving,
    save: async () => {
      const r = fromForm(form)
      if (Object.keys(validateRoutine(r)).length) return setShowErrors(true)
      setSaving(true)
      try {
        await api.saveRoutine(isNew ? r : { ...r, id })
        done()
      } catch {
        setShowErrors(true)
      } finally {
        setSaving(false)
      }
    },
    cancel: done,
    confirmDelete,
    askDelete: () => setConfirmDelete(true),
    keep: () => setConfirmDelete(false),
    remove: async () => {
      await api.deleteRoutine(id)
      done()
    },
  }
}
