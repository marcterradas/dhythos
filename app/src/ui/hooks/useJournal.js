import { useState } from 'react'
import { router } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import { useToast } from '@/ui/hooks/useToast'
import { entryFromForm, journalOverview, validateEntryForm } from 'shared/domain/journal'

async function loadJournal() {
  const [entries, saved, todayWorkout, me, progress, active, plan] = await Promise.all([
    api.getJournal(), api.getSaved(), api.getTodayWorkout(), api.getMe(), api.getProgress(), api.getActiveWorkout(), api.getWeekPlan(),
  ])
  return {
    ...journalOverview(entries, new Date()),
    saved, todayWorkout, goals: me.goals, exerciseProgress: progress, active, plan,
    recent: entries.filter(e => e.exercises?.length).slice(0, 3),
  }
}

// Journal screen: data, tab + sheets, and every user action (validate with domain → api → reload).
// Start never overwrites a running workout: the API hands it back and the sheet offers Resume / Discard.
export function useJournal() {
  const { data, reload } = useLoad(loadJournal)
  const [tab, setTab] = useState('log')
  const [sheetDate, setSheetDate] = useState(null)
  const [startOpen, setStartOpen] = useState(false)
  const [toast, showToast] = useToast()

  const openWorkout = () => {
    setStartOpen(false)
    router.push('/workout')
  }

  return {
    data,
    tab, setTab,
    tabs: [{ id: 'log', label: 'Log' }, { id: 'progress', label: 'Progress' }, { id: 'saved', label: `Saved ${data?.saved.length ?? ''}` }],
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
    startSaved: async id => {
      if (data.active) return setStartOpen(true)
      await api.startWorkout({ kind: 'saved', id })
      openWorkout()
    },
    removeSaved: async id => {
      await api.removeSaved(id)
      showToast('Removed from saved')
      reload()
    },
  }
}
