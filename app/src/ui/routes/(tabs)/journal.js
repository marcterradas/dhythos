import { View } from 'react-native'
import {
  AppHeader,
  DayPanel,
  GoalSheet,
  LogTab,
  NewEntrySheet,
  PlanSheet,
  ProgressTab,
  SavedTab,
  Screen,
  StartWorkoutSheet,
  Tabs,
  Toast,
} from '@/ui/components'
import { useJournal } from '@/ui/hooks/useJournal'
import { useT } from '@/ui/i18n'

// Main screen of the app: Log / Progress / Saved tabs + the new-entry and start-workout sheets.
export default function JournalScreen() {
  const j = useJournal()
  const t = useT()
  if (!j.data)
    return (
      <Screen>
        <AppHeader title={t('nav.journal')} />
      </Screen>
    )

  const dayPanel = (
    <DayPanel
      day={j.day}
      onLog={j.openEntry}
      onPlan={j.openPlan}
      onStart={j.startRoutine}
      onRest={j.setRest}
      onMove={j.moveMissed}
      onSkip={j.skipMissed}
    />
  )
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <AppHeader title={t('nav.journal')} />
        <Tabs value={j.tab} onChange={j.setTab} tabs={j.tabs} />
        {j.tab === 'log' && (
          <LogTab
            data={j.data}
            selected={j.selected}
            onSelect={j.setSelected}
            dayPanel={dayPanel}
            onNewEntry={j.openEntry}
            onStartWorkout={j.openStart}
          />
        )}
        {j.tab === 'progress' && (
          <ProgressTab data={j.data} onGoal={j.openGoal} onStart={j.openStart} onBrowse={j.browseRoutines} />
        )}
        {j.tab === 'saved' && (
          <SavedTab
            data={j.data}
            view={j.view}
            onView={j.setView}
            onStart={j.startRoutine}
            onDuplicate={j.duplicateRoutine}
            onDelete={j.deleteRoutine}
            onPlan={j.openPlan}
          />
        )}
      </Screen>

      {!!j.sheetDate && (
        <NewEntrySheet key={j.sheetDate} visible date={j.sheetDate} onClose={j.closeEntry} onSave={j.addEntry} />
      )}
      <StartWorkoutSheet
        visible={j.startOpen}
        onClose={j.closeStart}
        today={j.data.todayRoutines}
        routines={j.data.routines}
        recent={j.data.recent}
        active={j.data.active}
        onStart={j.start}
        onResume={j.resume}
        onDiscard={j.discard}
      />
      {!!j.planDate && (
        <PlanSheet
          key={j.planDate.date}
          visible
          date={j.planDate.date}
          scope={j.planDate.scope}
          plan={j.data.plan}
          routines={j.data.routines}
          todayKey={j.data.todayKey}
          onClose={j.closePlan}
          onSave={j.savePlan}
        />
      )}
      {!!j.goalEdit && (
        <GoalSheet
          key={j.goalEdit.id ?? 'new'}
          goal={j.goalEdit}
          onClose={j.closeGoal}
          onSave={j.saveGoal}
          onStatus={j.setGoalStatus}
          onDelete={j.deleteGoal}
        />
      )}
      <Toast message={j.toast} />
    </View>
  )
}
