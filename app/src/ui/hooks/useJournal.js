import { useState } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import { useToast } from '@/ui/hooks/useToast'
import { useT } from '@/ui/i18n'
import { dayInfo, entryFromForm, journalOverview, validateEntryForm } from 'shared/domain/journal'
import { nextPlanned, plannedOn } from 'shared/domain/plan'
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
  const today = parseYmd(overview.todayKey)
  const doneToday = entries.filter(e => e.date === overview.todayKey).map(e => e.templateId)
  return {
    ...overview,
    routines,
    plan,
    schedule: { plan, routines },
    todayRoutines: plannedOn(plan, routines, overview.todayKey).filter(r => !doneToday.includes(r.id)),
    next: nextPlanned(plan, routines, entries, today),
    goals,
    active,
    recent: entries.filter(e => e.exercises?.length).slice(0, 3),
  }
}

const TABS = ['log', 'progress', 'saved']

// Journal screen: data, tab + sheets, and every user action (validate with domain → api → reload).
// Tab and Saved subview live in the URL (?tab=saved&view=plan) so other screens can link straight to them.
// Start never overwrites a running workout: the API hands it back and the sheet offers Resume / Discard.
export function useJournal() {
  const params = useLocalSearchParams()
  const { data, reload } = useLoad(loadJournal)
  const [sheetDate, setSheetDate] = useState(null)
  const [startOpen, setStartOpen] = useState(false)
  const [planDate, setPlanDate] = useState(null)
  const [selected, setSelected] = useState(null) // calendar day (null = today)
  const [goalEdit, setGoalEdit] = useState(null) // null = closed, {} = new goal, a goal = editing it
  const [toast, showToast] = useToast()
  const t = useT()
  const tab = TABS.includes(params.tab) ? params.tab : 'log'
  const view = params.view === 'plan' ? 'plan' : 'routines'

  const openWorkout = () => {
    setStartOpen(false)
    router.push('/workout')
  }
  const startRoutine = async id => {
    if (data.active) return setStartOpen(true)
    await api.startWorkout({ kind: 'routine', id }, t('session.workout'))
    openWorkout()
  }

  return {
    data,
    tab,
    setTab: id => router.setParams({ tab: id === 'log' ? undefined : id, view: undefined }),
    tabs: TABS.map(id => ({ id, label: t(`journal.${id}`) })),
    browseRoutines: () => router.setParams({ tab: 'saved', view: undefined }),
    view,
    setView: v => router.setParams({ view: v === 'plan' ? 'plan' : undefined }),
    toast,

    sheetDate,
    openEntry: (date = data.todayKey) => setSheetDate(date),
    closeEntry: () => setSheetDate(null),
    addEntry: async form => {
      const errors = validateEntryForm(form, data.todayKey)
      if (Object.keys(errors).length) return { errors }
      await api.createJournalEntry(entryFromForm(form))
      setSheetDate(null)
      showToast(t('journal.entrySaved'))
      reload()
    },

    startOpen,
    openStart: () => setStartOpen(true),
    closeStart: () => setStartOpen(false),
    start: async from => {
      await api.startWorkout(from, t('session.workout'))
      openWorkout()
    },
    resume: openWorkout,
    discard: async () => {
      await api.discardActiveWorkout()
      showToast(t('journal.workoutDiscarded'))
      reload()
    },
    startRoutine,

    duplicateRoutine: async id => {
      await api.duplicateRoutine(id)
      showToast(t('journal.routineDuplicated'))
      reload()
    },
    deleteRoutine: async id => {
      await api.deleteRoutine(id)
      showToast(t('journal.routineDeleted'))
      reload()
    },

    selected: selected ?? data?.todayKey,
    setSelected,
    day: data && dayInfo(parseYmd(selected ?? data.todayKey), data.entries, data.schedule, data.todayKey),
    setRest: async date => {
      await api.setPlannedRoutines(date, [], 'date')
      showToast(t('journal.restSet'))
      reload()
    },
    moveMissed: async (id, from) => {
      await api.reschedulePlanned(id, from, data.todayKey)
      showToast(t('journal.movedToday'))
      reload()
    },
    skipMissed: async (id, from) => {
      await api.reschedulePlanned(id, from, null)
      showToast(t('journal.skipped'))
      reload()
    },

    planDate,
    openPlan: (date, scope = 'date') => setPlanDate({ date, scope }),
    closePlan: () => setPlanDate(null),
    savePlan: async (ids, scope) => {
      await api.setPlannedRoutines(planDate.date, ids, scope)
      setPlanDate(null)
      showToast(t(scope === 'date' ? 'journal.planUpdatedDay' : 'journal.planUpdatedWeek'))
      reload()
    },

    goalEdit,
    openGoal: (goal = {}) => setGoalEdit(goal),
    closeGoal: () => setGoalEdit(null),
    saveGoal: async form => {
      const input = goalFromForm(form)
      const errors = validateGoal(input, data.todayKey)
      if (Object.keys(errors).length) return { errors }
      await api.saveGoal({ ...input, id: goalEdit.id })
      setGoalEdit(null)
      showToast(t('goal.saved'))
      reload()
    },
    setGoalStatus: async status => {
      await api.setGoalStatus(goalEdit.id, status)
      setGoalEdit(null)
      showToast(t(`goal.toast.${status}`))
      reload()
    },
    deleteGoal: async () => {
      await api.deleteGoal(goalEdit.id)
      setGoalEdit(null)
      showToast(t('goal.deleted'))
      reload()
    },
  }
}
