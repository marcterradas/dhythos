import { View } from 'react-native'
import {
  AppHeader,
  DayPanel,
  GoalSheet,
  Loading,
  LogTab,
  NewEntrySheet,
  PlanSheet,
  ProgressSection,
  SavedSheet,
  Screen,
  StartWorkoutSheet,
  Toast,
} from '@/ui/components'
import { useJournal } from '@/ui/hooks/useJournal'
import { useT } from '@/ui/i18n'

// Main screen of the app, one view: Start → calendar + day → progress. Routines & weekly plan open in a sheet + the new-entry and start-workout sheets.
export default function JournalScreen() {
  const j = useJournal()
  const t = useT()
  if (!j.data)
    return (
      <Screen header={<AppHeader title={t('nav.journal')} />}>
        <Loading error={j.error} onRetry={j.retry} />
      </Screen>
    )

  const dayPanel = (
    <DayPanel
      day={j.day}
      nextId={j.nextId}
      onLog={j.openEntry}
      onPlan={j.openPlan}
      onRest={j.setRest}
      onMove={j.moveMissed}
      onSkip={j.skipMissed}
    />
  )
  return (
    <View style={{ flex: 1 }}>
      <Screen split header={<AppHeader title={t('nav.journal')} />}>
        <LogTab
          data={j.data}
          selected={j.selected}
          onSelect={j.setSelected}
          dayPanel={dayPanel}
          progress={<ProgressSection data={j.data} day={j.day} onGoal={j.openGoal} />}
          onStartWorkout={j.openStart}
          onStartRoutine={j.startRoutine}
          onLibrary={() => j.setSaved('routines')}
        />
      </Screen>

      <SavedSheet
        data={j.data}
        view={j.saved}
        error={j.saveError}
        onView={j.setSaved}
        onClose={() => j.setSaved(null)}
        onStart={j.startFromSaved}
        onDuplicate={j.duplicateRoutine}
        onDelete={j.deleteRoutine}
        onPlan={j.openPlanFromSaved}
        onGoal={j.openGoalFromSaved}
        onOpenRoutine={j.openRoutineFromSaved}
      />

      {!!j.sheetDate && (
        <NewEntrySheet
          key={j.sheetDate}
          visible
          date={j.sheetDate}
          error={j.saveError}
          onClose={j.closeEntry}
          onSave={j.addEntry}
        />
      )}
      <StartWorkoutSheet
        visible={j.startOpen}
        error={j.saveError}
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
          onNewRoutine={j.newRoutineFromPlan}
          error={j.saveError}
        />
      )}
      {!!j.goalEdit && (
        <GoalSheet
          key={j.goalEdit.id ?? j.goalEdit.exercise ?? 'new'}
          goal={j.goalEdit}
          error={j.saveError}
          onClose={j.closeGoal}
          onSave={j.saveGoal}
          onDelete={j.deleteGoal}
        />
      )}
      <Toast message={j.toast || j.saveError} />
    </View>
  )
}
