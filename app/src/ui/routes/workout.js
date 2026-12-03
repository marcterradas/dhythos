import { useEffect, useState } from 'react'
import { Pressable, Share, StyleSheet, TextInput, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { Button, EmptyState, ExerciseCard, ExercisePicker, FinishReview, IconButton, Row, Screen, StatRow, Text } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import {
  addSet, clock, copyPrevious, elapsedMs, finishSummary, newExercise, progress, restLeft, shiftRest, toggleRestPause, toggleSet,
} from 'shared/domain/session'
import { formatMinutes } from 'shared/domain/journal'
import { recentExercises } from 'shared/domain/exercises'
import { colors, fs, fw, layoutMax, radius, space } from '@/ui/theme'

async function loadWorkout() {
  const [session, history, exercises] = await Promise.all([api.getActiveWorkout(), api.getJournal(), api.getExercises()])
  return { session, history, exercises, recent: recentExercises(history) }
}

// Active workout (brief §6.4–6.7). The session is the API's draft: every edit is saved straight away,
// so leaving, coming back or reloading (web) resumes it. Timers are timestamps, not counters.
// Modes: 'plan' = whole list, 'focus' = one exercise at a time, 'review' = finish, 'saved' = done.
export default function WorkoutScreen() {
  const insets = useSafeAreaInsets()
  const { data, reload } = useLoad(loadWorkout)
  const [session, setSession] = useState(null)
  const [mode, setMode] = useState('plan')
  const [current, setCurrent] = useState(0)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(null)
  const [picking, setPicking] = useState(false)
  const [now, setNow] = useState(Date.now())

  useEffect(() => { if (data) setSession(data.session) }, [data])
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  if (!data) return <Screen />
  if (saved) return <Saved entry={saved} />
  if (!session) {
    return (
      <Screen>
        <EmptyState icon="barbell-outline" title="No workout in progress" description="Start one from the Journal.">
          <Button onPress={() => router.replace('/journal')}>Go to Journal</Button>
        </EmptyState>
      </Screen>
    )
  }

  const history = data.history
  const p = progress(session)
  const { exercises } = session

  // Every change goes to the API draft at once (brief §6.5: persist after each edit).
  function update(next) {
    setSession(next)
    api.saveActiveWorkout(next)
  }
  const updateEx = (id, fn) => update({ ...session, exercises: exercises.map(e => (e.id === id ? fn(e) : e)) })

  function toggle(ex, si) {
    const r = toggleSet(session, ex.id, si, Date.now())
    setErrors(e => ({ ...e, [ex.sets[si].id]: r.errors }))
    if (!Object.keys(r.errors).length) update(r.session)
  }
  function move(i, delta) {
    const list = [...exercises]
    ;[list[i], list[i + delta]] = [list[i + delta], list[i]]
    update({ ...session, exercises: list })
  }
  function removeEx(id) {
    const left = exercises.filter(e => e.id !== id)
    update({ ...session, exercises: left })
    if (current >= left.length) setCurrent(Math.max(0, left.length - 1))
    if (!left.length) setMode('plan')
  }
  function addExercises(list) {
    const now = Date.now()
    update({ ...session, exercises: [...exercises, ...list.map((e, i) => newExercise(e.name, `x${now}-${i}`, history, { mode: e.mode }))] })
    setPicking(false)
  }
  async function createExercise(form) {
    const created = await api.createExercise(form)
    reload()
    return created
  }
  async function toggleFavorite(id) {
    await api.toggleFavoriteExercise(id)
    reload()
  }

  async function save(feedback) {
    if (saving) return // double tap: the API is idempotent too
    setSaving(true)
    try {
      setSaved(await api.finishWorkout(feedback))
    } catch (e) {
      setErrors({ save: e.message }) // draft is untouched: retry is safe
    } finally {
      setSaving(false)
    }
  }
  async function discard() {
    await api.discardActiveWorkout()
    router.replace('/journal')
  }

  const cardProps = (ex, i, focus) => ({
    exercise: ex, index: i, focus, errors, first: i === 0, last: i === exercises.length - 1,
    onUpdate: next => updateEx(ex.id, () => next),
    onToggleSet: si => toggle(ex, si),
    onAddSet: () => updateEx(ex.id, e => addSet(e, Date.now())),
    onRemoveSet: si => updateEx(ex.id, e => ({ ...e, sets: e.sets.filter((_, j) => j !== si) })),
    onCopyPrevious: si => updateEx(ex.id, e => copyPrevious(e, si)),
    onMove: d => move(i, d),
    onRemove: () => removeEx(ex.id),
  })

  const rest = session.rest
  const restMs = restLeft(rest, now)
  const setRest = r => update({ ...session, rest: r })
  const ex = exercises[current]
  const exDone = e => e.sets.length > 0 && e.sets.every(s => s.completed)

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {mode !== 'review' && (
        <SafeAreaView edges={['top']} style={st.topWrap}>
          <View style={st.top}>
            <IconButton icon="back" label="Leave workout (it keeps running)" onPress={() => (router.canGoBack() ? router.back() : router.replace('/journal'))} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <TextInput value={session.title} onChangeText={title => update({ ...session, title })} style={st.title} accessibilityLabel="Workout name" />
              <Text variant="dim" style={st.nums}>{clock(elapsedMs(session, now))} · {p.done}/{p.total} sets</Text>
            </View>
            <Button size="sm" variant="secondary" onPress={() => setMode('review')}>Finish</Button>
          </View>
          <View style={st.bar} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: p.pct }}>
            <View style={[st.barFill, { width: `${p.pct}%` }]} />
          </View>
        </SafeAreaView>
      )}

      <Screen edges={mode === 'review' ? ['top'] : []} style={{ gap: space[4], paddingBottom: rest ? 160 : space[10] }}>
        {mode === 'plan' && (
          <>
            {exercises.length > 0 && <Button size="lg" onPress={() => { setCurrent(Math.max(0, exercises.findIndex(e => !exDone(e)))); setMode('focus') }}>One exercise at a time</Button>}
            <View>
              {exercises.map((e, i) => <ExerciseCard key={e.id} {...cardProps(e, i, false)} />)}
              {!exercises.length && <EmptyState icon="barbell-outline" title="No exercises yet" description="Add the first one to start logging." />}
            </View>
            <Button variant="secondary" onPress={() => setPicking(true)}>+ Add exercises</Button>
          </>
        )}

        {mode === 'focus' && !!ex && (
          <>
            <Row justify="space-between">
              <IconButton icon="list" label="All exercises" onPress={() => setMode('plan')} />
              <View style={{ alignItems: 'center', gap: space[2] }}>
                <Text variant="overline">Exercise {current + 1} of {exercises.length}</Text>
                <Row gap={2}>
                  {exercises.map((e, i) => (
                    <Pressable key={e.id} accessibilityLabel={e.name} hitSlop={8} onPress={() => setCurrent(i)}
                      style={[st.dot, exDone(e) && st.dotDone, i === current && st.dotActive]} />
                  ))}
                </Row>
              </View>
              <Row gap={0}>
                <IconButton icon="chevron-back" label="Previous exercise" onPress={() => setCurrent(c => Math.max(0, c - 1))} style={current === 0 && { opacity: 0.3 }} />
                <IconButton icon="chevron-forward" label="Next exercise" onPress={() => setCurrent(c => Math.min(exercises.length - 1, c + 1))} style={current >= exercises.length - 1 && { opacity: 0.3 }} />
              </Row>
            </Row>
            <ExerciseCard key={ex.id} {...cardProps(ex, current, true)} />
            {exDone(ex) && current < exercises.length - 1 && (
              <Button variant="secondary" onPress={() => setCurrent(current + 1)}>Next: {exercises[current + 1].name}</Button>
            )}
          </>
        )}

        {mode === 'review' && (
          <>
            <Row gap={2}>
              <IconButton icon="back" label="Back to workout" onPress={() => setMode('plan')} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="h2" numberOfLines={1}>{session.title}</Text>
                <Text variant="dim">Review before saving</Text>
              </View>
            </Row>
            <FinishReview summary={finishSummary(session, history, now)} saving={saving} onSave={save} onBack={() => setMode('plan')} onDiscard={discard} />
            {!!errors.save && <Text variant="small" color={colors.danger}>{errors.save}. Your workout is still here; try again.</Text>}
          </>
        )}
      </Screen>

      {!!rest && mode !== 'review' && (
        <View style={[st.restWrap, { bottom: insets.bottom + space[3] }]} pointerEvents="box-none">
          <View style={st.rest}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text variant="dim">{restMs === 0 ? 'Rest over, go' : rest.leftMs != null ? 'Rest paused' : 'Rest'}</Text>
              <Text weight="bold" style={st.clock}>{clock(restMs)}</Text>
            </View>
            <Row gap={1} wrap justify="flex-end">
              <Button size="sm" variant="secondary" onPress={() => setRest(shiftRest(rest, -15, Date.now()))}>−15s</Button>
              <Button size="sm" variant="secondary" onPress={() => setRest(shiftRest(rest, 15, Date.now()))}>+15s</Button>
              {restMs > 0 && <Button size="sm" variant="secondary" onPress={() => setRest(toggleRestPause(rest, Date.now()))}>{rest.leftMs != null ? 'Resume' : 'Pause'}</Button>}
              <Button size="sm" onPress={() => setRest(null)}>{restMs === 0 ? 'Done' : 'Skip'}</Button>
            </Row>
          </View>
        </View>
      )}

      <ExercisePicker visible={picking} onClose={() => setPicking(false)} exercises={data.exercises} recent={data.recent}
        onAdd={addExercises} onCreate={createExercise} onToggleFavorite={toggleFavorite} />
    </View>
  )
}

// After saving: confirmation + optional next steps. The private note never goes into the share text.
function Saved({ entry }) {
  const share = () => Share.share({
    title: entry.title,
    message: [entry.title, ...entry.exercises.map(e => `${e.name}: ${e.sets.length} sets`)].join('\n'),
  }).catch(() => {})
  return (
    <Screen>
      <EmptyState icon="checkmark-circle-outline" title="Workout saved" description={entry.title}>
        <StatRow stats={[['Time', formatMinutes(entry.durationMin)], ['Exercises', entry.exercises.length], entry.volumeKg && ['Volume', `${entry.volumeKg.toLocaleString('en')} kg`]]} />
        <View style={{ gap: space[2], alignSelf: 'stretch', marginTop: space[4] }}>
          <Button onPress={() => router.replace(`/session/${entry.id}`)}>View workout</Button>
          <Button variant="secondary" onPress={share}>Share summary</Button>
          <Button variant="ghost" onPress={() => router.replace('/journal')}>Back to Journal</Button>
        </View>
      </EmptyState>
    </Screen>
  )
}

const st = StyleSheet.create({
  topWrap: { backgroundColor: colors.bg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  top: { flexDirection: 'row', alignItems: 'center', gap: space[2], width: '100%', maxWidth: layoutMax, alignSelf: 'center', paddingHorizontal: space[4], paddingVertical: space[2] },
  title: { color: colors.text, fontSize: fs.lg, fontWeight: fw.semibold, paddingVertical: 0 },
  nums: { fontVariant: ['tabular-nums'] },
  clock: { fontSize: fs.xxl, letterSpacing: -0.5, fontVariant: ['tabular-nums'] },
  bar: { height: 2, backgroundColor: colors.surface2 },
  barFill: { height: '100%', backgroundColor: colors.accent },

  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.surface2 },
  dotDone: { backgroundColor: colors.textMuted },
  dotActive: { width: 18, backgroundColor: colors.accent },

  restWrap: { position: 'absolute', left: space[4], right: space[4], alignItems: 'center' },
  rest: {
    width: '100%', maxWidth: 576, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[3],
    backgroundColor: colors.surface2, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderStrong,
    borderRadius: radius.lg, paddingVertical: space[3], paddingHorizontal: space[4],
  },
})
