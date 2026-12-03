import { View } from 'react-native'
import { AppHeader, LogTab, NewEntrySheet, ProgressTab, SavedTab, Screen, StartWorkoutSheet, Tabs, Toast } from '@/ui/components'
import { useJournal } from '@/ui/hooks/useJournal'

// Main screen of the app: Log / Progress / Saved tabs + the new-entry and start-workout sheets.
export default function JournalScreen() {
  const j = useJournal()
  if (!j.data) return <Screen><AppHeader title="Journal" /></Screen>

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <AppHeader title="Journal" />
        <Tabs value={j.tab} onChange={j.setTab} tabs={j.tabs} />
        {j.tab === 'log' && <LogTab data={j.data} onNewEntry={j.openEntry} onStartWorkout={j.openStart} />}
        {j.tab === 'progress' && <ProgressTab data={j.data} />}
        {j.tab === 'saved' && <SavedTab saved={j.data.saved} onRemove={j.removeSaved} onStart={j.startSaved} />}
      </Screen>

      {!!j.sheetDate && <NewEntrySheet key={j.sheetDate} visible date={j.sheetDate} onClose={j.closeEntry} onSave={j.addEntry} />}
      <StartWorkoutSheet
        visible={j.startOpen}
        onClose={j.closeStart}
        today={j.data.todayWorkout}
        saved={j.data.saved}
        recent={j.data.recent}
        active={j.data.active}
        onStart={j.start}
        onResume={j.resume}
        onDiscard={j.discard}
      />
      <Toast message={j.toast} />
    </View>
  )
}
