import { useState } from 'react'
import { View } from 'react-native'
import { router } from 'expo-router'
import { AppHeader, LogTab, NewEntrySheet, ProgressTab, SavedTab, Screen, StartWorkoutSheet, Tabs, Toast } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { useToast } from '@/ui/hooks/useToast'
import { api } from '@/api'
import { entryFromForm, journalOverview, validateEntryForm } from 'shared/domain/journal'

// What the Journal needs: API calls + domain derivations. Module-level = stable for useLoad.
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

// Main screen of the app. Thin: UI-only state (tab, sheet) + wiring user actions to the API.
export default function JournalScreen() {
  const { data, reload } = useLoad(loadJournal)
  const [tab, setTab] = useState('log')
  const [sheetDate, setSheetDate] = useState(null) // null = closed
  const [startOpen, setStartOpen] = useState(false)
  const [toast, showToast] = useToast()

  if (!data) return <Screen><AppHeader title="Journal" /></Screen>

  const openSheet = (date = data.todayKey) => setSheetDate(date)

  async function addEntry(form) {
    const errors = validateEntryForm(form, data.todayKey)
    if (Object.keys(errors).length) return { errors }
    await api.createJournalEntry(entryFromForm(form))
    setSheetDate(null)
    showToast('Entry saved')
    reload()
  }

  // Start never overwrites a running workout: the API hands it back, and the sheet offers Resume / Discard.
  async function start(from) {
    await api.startWorkout(from)
    setStartOpen(false)
    router.push('/workout')
  }
  function resume() {
    setStartOpen(false)
    router.push('/workout')
  }
  async function discard() {
    await api.discardActiveWorkout()
    showToast('Workout discarded')
    reload()
  }
  // Start from a routine: if one is running, open the sheet instead (Resume / Discard first).
  const startSaved = id => (data.active ? setStartOpen(true) : start({ kind: 'saved', id }))

  async function removeSaved(id) {
    await api.removeSaved(id)
    showToast('Removed from saved')
    reload()
  }

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <AppHeader title="Journal" />

        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[{ id: 'log', label: 'Log' }, { id: 'progress', label: 'Progress' }, { id: 'saved', label: `Saved ${data.saved.length}` }]}
        />

        {tab === 'log' && <LogTab data={data} onNewEntry={openSheet} onStartWorkout={() => setStartOpen(true)} />}
        {tab === 'progress' && <ProgressTab data={data} />}
        {tab === 'saved' && <SavedTab saved={data.saved} onRemove={removeSaved} onStart={startSaved} />}
      </Screen>

      {sheetDate && (
        <NewEntrySheet key={sheetDate} visible date={sheetDate} onClose={() => setSheetDate(null)} onSave={addEntry} />
      )}
      <StartWorkoutSheet
        visible={startOpen}
        onClose={() => setStartOpen(false)}
        today={data.todayWorkout}
        saved={data.saved}
        recent={data.recent}
        active={data.active}
        onStart={start}
        onResume={resume}
        onDiscard={discard}
      />
      <Toast message={toast} />
    </View>
  )
}
