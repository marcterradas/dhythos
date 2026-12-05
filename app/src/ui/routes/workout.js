import { StyleSheet, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  Button,
  EmptyState,
  ExerciseCard,
  ExercisePicker,
  FinishReview,
  IconButton,
  Row,
  Screen,
  StatRow,
  Text,
} from '@/ui/components'
import { useWorkout } from '@/ui/hooks/useWorkout'
import { useT } from '@/ui/i18n'
import { layoutMax, radius, space, makeStyles, rem } from '@/ui/theme'

// Active workout screen: top bar (name, Finish, time · sets · exercises stats) → exercise list | finish review,
// floating rest timer, exercise picker. All state and rules: useWorkout + domain/session.
export default function WorkoutScreen() {
  const st = useSt()
  const insets = useSafeAreaInsets()
  const w = useWorkout()
  const t = useT()

  if (w.loading) return <Screen />
  if (w.saved) return <Saved s={w.saved} />
  if (w.empty) {
    return (
      <Screen>
        <EmptyState icon="barbell-outline" title={t('workout.noneTitle')} description={t('workout.noneText')}>
          <Button href="/journal">{t('common.goJournal')}</Button>
        </EmptyState>
      </Screen>
    )
  }

  const review = w.mode === 'review'
  return (
    <View style={st.workout}>
      {!review && (
        <SafeAreaView edges={['top']} style={st.workout__header}>
          <View style={st.workout__toolbar}>
            <IconButton icon="back" label={t('workout.leave')} onPress={w.leave} />
            <View style={st.workout__info}>
              <Text variant="h3" numberOfLines={1}>
                {w.title}
              </Text>
            </View>
            <Button size="sm" variant="secondary" onPress={w.toReview}>
              {t('workout.finish')}
            </Button>
          </View>
          <View style={st.workout__stats}>
            <View style={st.workout__stat}>
              <Text variant="overline">{t('stat.time')}</Text>
              <Text variant="h2">{w.clock}</Text>
            </View>
            <View style={st.workout__stat}>
              <Text variant="overline">{t('stat.sets')}</Text>
              <Text variant="h2">{w.sets}</Text>
            </View>
            <View style={st.workout__stat}>
              <Text variant="overline">{t('stat.exercises')}</Text>
              <Text variant="h2">{w.exercisesDone}</Text>
            </View>
          </View>
          <View
            style={st.workout__progress}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: w.pct }}
          >
            <View style={[st.workout__progressFill, { width: `${w.pct}%` }]} />
          </View>
        </SafeAreaView>
      )}

      <Screen edges={review ? ['top'] : []} style={[st.workout__body, !!w.rest && st['workout__body--rest']]}>
        {w.mode === 'plan' && (
          <>
            <View>
              {w.cards.map(c => (
                <ExerciseCard key={c.exercise.id} {...c} />
              ))}
              {w.noExercises && (
                <EmptyState
                  icon="barbell-outline"
                  title={t('workout.noExercises')}
                  description={t('workout.noExercisesText')}
                />
              )}
            </View>
            {w.noExercises && (
              <Button variant="secondary" onPress={w.openPicker}>
                {t('workout.addExercises')}
              </Button>
            )}
          </>
        )}

        {review && (
          <>
            <Row gap={2}>
              <IconButton icon="back" label={t('workout.backToWorkout')} onPress={w.toPlan} />
              <View style={st.workout__info}>
                <Text variant="h2" numberOfLines={1}>
                  {w.title}
                </Text>
                <Text variant="dim">{t('workout.reviewSub')}</Text>
              </View>
            </Row>
            <FinishReview
              summary={w.review.summary}
              saving={w.review.saving}
              onSave={w.review.save}
              onBack={w.toPlan}
              onDiscard={w.review.discard}
            />
            {!!w.review.error && (
              <Text variant="small" tone="danger">
                {w.review.error}
              </Text>
            )}
          </>
        )}
      </Screen>

      {!!w.rest && !review && (
        <View style={[st.workout__restDock, { bottom: insets.bottom + space[3] }]} pointerEvents="box-none">
          <View style={st.workout__rest}>
            <View style={st.workout__info}>
              <Text variant="dim">{w.rest.label}</Text>
              <Text variant="h1">{w.rest.clock}</Text>
            </View>
            <Row gap={1} wrap justify="flex-end">
              <Button size="sm" variant="secondary" onPress={w.rest.minus}>
                −15s
              </Button>
              <Button size="sm" variant="secondary" onPress={w.rest.plus}>
                +15s
              </Button>
              {!!w.rest.pauseLabel && (
                <Button size="sm" variant="secondary" onPress={w.rest.togglePause}>
                  {w.rest.pauseLabel}
                </Button>
              )}
              <Button size="sm" onPress={w.rest.end}>
                {w.rest.endLabel}
              </Button>
            </Row>
          </View>
        </View>
      )}

      <ExercisePicker {...w.picker} />
    </View>
  )
}

// After saving: confirmation + optional next steps.
function Saved({ s }) {
  const st = useSt()
  const t = useT()
  return (
    <Screen>
      <EmptyState icon="checkmark-circle-outline" title={t('workout.saved')} description={s.title}>
        <StatRow stats={s.stats} />
        {!!s.routineNote && <Text variant="dim">{s.routineNote}</Text>}
        <View style={st.workout__savedActions}>
          <Button onPress={s.view}>{t('workout.view')}</Button>
          <Button variant="secondary" onPress={s.share}>
            {t('workout.shareSummary')}
          </Button>
          {s.canSaveRoutine && (
            <Button variant="secondary" onPress={s.routine}>
              {s.routineLabel}
            </Button>
          )}
          <Button variant="ghost" onPress={s.back}>
            {t('common.backJournal')}
          </Button>
        </View>
      </EmptyState>
    </Screen>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    workout: { flex: 1, backgroundColor: colors.bg },
    workout__info: { flex: 1, minWidth: 0 },
    workout__body: { gap: space[4], paddingBottom: space[10] },
    'workout__body--rest': { paddingBottom: rem(10) },
    workout__stats: {
      flexDirection: 'row',
      gap: space[4],
      width: '100%',
      maxWidth: layoutMax,
      alignSelf: 'center',
      paddingHorizontal: space[4],
      paddingBottom: space[3],
    },
    workout__stat: { flex: 1, minWidth: 0, alignItems: 'center' },
    workout__savedActions: { gap: space[2], alignSelf: 'stretch', marginTop: space[4] },
    workout__header: {
      backgroundColor: colors.bg,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    workout__toolbar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      width: '100%',
      maxWidth: layoutMax,
      alignSelf: 'center',
      paddingHorizontal: space[4],
      paddingVertical: space[2],
    },
    workout__progress: { height: rem(0.25), backgroundColor: colors.surface2 },
    workout__progressFill: { height: '100%', backgroundColor: colors.accent },

    workout__restDock: { position: 'absolute', left: space[4], right: space[4], alignItems: 'center' },
    workout__rest: {
      width: '100%',
      maxWidth: rem(36),
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: space[3],
      backgroundColor: colors.surface2,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.borderStrong,
      borderRadius: radius.lg,
      paddingVertical: space[3],
      paddingHorizontal: space[4],
    },
  }),
)
