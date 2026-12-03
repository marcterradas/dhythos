import { useState } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import { useToast } from '@/ui/hooks/useToast'
import { entryFromForm, journalOverview, validateEntryForm } from 'shared/domain/journal'
import { nextPlanned, plannedOn } from 'shared/domain/plan'
import { parseYmd } from 'shared/domain/dates'

async function loadJournal() {
  const [entries, routines, plan, me, progress, active] = await Promise.all([
    api.getJournal(),
    api.getRoutines(),
    api.getPlan(),
    api.getMe(),
    api.getProgress(),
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
    goals: me.goals,
    exerciseProgress: progress,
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
  const [toast, showToast] = useToast()
  const tab = TABS.includes(params.tab) ? params.tab : 'log'
  const view = params.view === 'plan' ? 'plan' : 'routines'

  const openWorkout = () => {
    setStartOpen(false)
    router.push('/workout')
  }
  const startRoutine = async id => {
    if (data.active) return setStartOpen(true)
    await api.startWorkout({ kind: 'routine', id })
    openWorkout()
  }

  return {
    data,
    tab,
    setTab: id => router.setParams({ tab: id === 'log' ? undefined : id, view: undefined }),
    tabs: [
      { id: 'log', label: 'Log' },
      { id: 'progress', label: 'Progress' },
      { id: 'saved', label: 'Saved' },
    ],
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
      showToast('Entry saved')
      reload()
    },

    startOpen,
    openStart: () => setStartOpen(true),
    closeStart: () => setStartOpen(false),
    start: async from => {
      await api.startWorkout(from)
      openWorkout()
    },
    resume: openWorkout,
    discard: async () => {
      await api.discardActiveWorkout()
      showToast('Workout discarded')
      reload()
    },
    startRoutine,

    duplicateRoutine: async id => {
      await api.duplicateRoutine(id)
      showToast('Routine duplicated')
      reload()
    },
    deleteRoutine: async id => {
      await api.deleteRoutine(id)
      showToast('Routine deleted. Past workouts are kept.')
      reload()
    },

    planDate,
    openPlan: (date, scope = 'date') => setPlanDate({ date, scope }),
    closePlan: () => setPlanDate(null),
    savePlan: async (ids, scope) => {
      await api.setPlannedRoutines(planDate.date, ids, scope)
      setPlanDate(null)
      showToast(scope === 'date' ? 'Plan updated for that day' : 'Weekly plan updated')
      reload()
    },
  }
}
