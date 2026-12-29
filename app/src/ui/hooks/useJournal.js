import { useState } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import { useAction } from '@/ui/hooks/useAction'
import { useT } from '@/ui/i18n'
import { dayInfo, entryFromForm, journalOverview, validateEntryForm } from 'shared/domain/journal'
import { plannedOn } from 'shared/domain/plan'
import { parseYmd } from 'shared/domain/dates'
import { goalFromForm, validateGoal } from 'shared/domain/goals'

async function loadJournal() {
  const [entries, routines, plan, goals, active] = await Promise.all([
    api.getJournal(),
    api.getRoutines(),
    api.getPlan(),
    api.getGoals(),
    api.getActiveWorkout(),
  ])
  const overview = journalOverview(entries, new Date())
  const doneToday = entries.filter(e => e.date === overview.todayKey).map(e => e.templateId)
  return {
    ...overview,
    routines,
    plan,
    schedule: { plan, routines },
    todayRoutines: plannedOn(plan, routines, overview.todayKey).filter(r => !doneToday.includes(r.id)),
    goals,
    active,
    recent: entries.filter(e => e.exercises?.length).slice(0, 3),
  }
}

// Journal screen: data, tab + sheets, and every user action (validate with domain → api → reload).
// The Saved sheet and its view live in the URL (?saved=routines | ?saved=plan) so other screens can link straight to them.
// Start never overwrites a running workout: the API hands it back and the sheet offers Resume / Discard.
export function useJournal() {
  const params = useLocalSearchParams()
  const { data, error, reload } = useLoad(loadJournal)
  const [sheetDate, setSheetDate] = useState(null)
  const [startOpen, setStartOpen] = useState(false)
  const [planDate, setPlanDate] = useState(null)
  const [selected, setSelected] = useState(null) // calendar day (null = today)
  const [goalEdit, setGoalEdit] = useState(null) // null = closed, {} = new weekly goal, { type: 'load', exercise } = new weight goal, a goal = editing it
  const { act, toast, error: saveError } = useAction(reload)
  const t = useT()
  const saved = params.saved === 'plan' ? 'plan' : params.saved ? 'routines' : null

  const openWorkout = () => {
    setStartOpen(false)
    router.push('/workout')
  }
  // ponytail: one sheet at a time (stacked Modals misbehave), so actions from the Saved sheet close it first.
  const fromSaved =
    fn =>
    (...args) => {
      router.setParams({ saved: undefined })
      return fn(...args)
    }
  const start = async from => {
    if (await act(() => api.startWorkout(from, t('session.workout')))) openWorkout()
  }
  const startRoutine = id => (data.active ? setStartOpen(true) : start({ kind: 'routine', id }))

  return {
    data,
    error,
    retry: reload,
    saved,
    setSaved: v => router.setParams({ saved: v ?? undefined }),
    toast,
    saveError,

    sheetDate,
    openEntry: (date = data.todayKey) => setSheetDate(date),
    closeEntry: () => setSheetDate(null),
    addEntry: async form => {
      const errors = validateEntryForm(form, data.todayKey)
      if (Object.keys(errors).length) return { errors }
      if (await act(() => api.createJournalEntry(entryFromForm(form)), t('journal.entrySaved'))) setSheetDate(null)
    },

    startOpen,
    openStart: () => setStartOpen(true),
    closeStart: () => setStartOpen(false),
    start,
    resume: openWorkout,
    discard: () => act(api.discardActiveWorkout, t('journal.workoutDiscarded')),
    startRoutine,

    duplicateRoutine: id => act(() => api.duplicateRoutine(id), t('journal.routineDuplicated')),
    deleteRoutine: id => act(() => api.deleteRoutine(id), t('journal.routineDeleted')),

    selected: selected ?? data?.todayKey,
    setSelected,
    day: data && dayInfo(parseYmd(selected ?? data.todayKey), data.entries, data.schedule, data.todayKey),
    nextId:
      data && !data.active && (selected ?? data.todayKey) === data.todayKey ? data.todayRoutines[0]?.id : undefined,
    setRest: date => act(() => api.setPlannedRoutines(date, [], 'date'), t('journal.restSet')),
    moveMissed: (id, from) => act(() => api.reschedulePlanned(id, from, data.todayKey), t('journal.movedToday')),
    skipMissed: (id, from) => act(() => api.reschedulePlanned(id, from, null), t('journal.skipped')),

    planDate,
    openPlan: (date, scope = 'date') => setPlanDate({ date, scope }),
    openPlanFromSaved: fromSaved((date, scope = 'date') => setPlanDate({ date, scope })),
    closePlan: () => setPlanDate(null),
    savePlan: async (ids, scope) => {
      const message = t(scope === 'date' ? 'journal.planUpdatedDay' : 'journal.planUpdatedWeek')
      if (await act(() => api.setPlannedRoutines(planDate.date, ids, scope), message)) setPlanDate(null)
    },
    newRoutineFromPlan: () => {
      setPlanDate(null)
      router.push('/routine/new')
    },

    goalEdit,
    openGoal: (goal = {}) => setGoalEdit(goal),
    openGoalFromSaved: fromSaved((goal = {}) => setGoalEdit(goal)),
    startFromSaved: fromSaved(id => startRoutine(id)),
    openRoutineFromSaved: fromSaved(id => router.push(`/routine/${id}`)),
    closeGoal: () => setGoalEdit(null),
    saveGoal: async form => {
      const input = goalFromForm(form)
      const errors = validateGoal(input)
      if (Object.keys(errors).length) return { errors }
      if (await act(() => api.saveGoal({ ...input, id: goalEdit.id }), t('goal.saved'))) setGoalEdit(null)
    },
    deleteGoal: async () => {
      if (await act(() => api.deleteGoal(goalEdit.id), t('goal.deleted'))) setGoalEdit(null)
    },
  }
}
