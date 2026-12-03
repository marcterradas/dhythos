import { useEffect, useRef, useState } from 'react'
import { Modal, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { Button, Chip, EmptyState, ExerciseCard, ExerciseTable, IconButton, Row, Screen, SportIcon, StatRow, Text } from '@/ui/components'
import { useTimer } from '@/ui/hooks/useTimer'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { WEEKDAYS } from 'shared/domain/catalog'
import { colors, radius, space } from '@/ui/theme'

const REST_OPTIONS = [60, 90, 120, 180]

const newSet = (id, p = {}) => ({ id, weight: 0, reps: 0, rpe: 7, comment: '', completed: false, ...p })
const INITIAL = [
  { id: 'bench', name: 'Bench Press', note: 'Pause 1 sec on chest',
    lastWeek: [{ weight: 95, reps: 10, rpe: 7 }, { weight: 95, reps: 9, rpe: 8 }, { weight: 90, reps: 10, rpe: 8 }],
    sets: [newSet(1, { weight: 100, reps: 10, rpe: 7 }), newSet(2, { weight: 100, reps: 8, rpe: 8 }), newSet(3, { weight: 95, reps: 8, rpe: 9 })] },
  { id: 'pullups', name: 'Pull Ups', note: 'Bodyweight + added weight',
    lastWeek: [{ weight: 0, reps: 10, rpe: 7 }, { weight: 0, reps: 9, rpe: 8 }, { weight: 0, reps: 8, rpe: 9 }],
    sets: [newSet(1, { weight: 5, reps: 10, rpe: 7 }), newSet(2, { weight: 5, reps: 8, rpe: 8 }), newSet(3, { weight: 0, reps: 10, rpe: 8 })] },
  { id: 'row', name: 'Bent-over Row', note: 'Brace core, pull to belly',
    lastWeek: [{ weight: 75, reps: 10, rpe: 7 }, { weight: 75, reps: 10, rpe: 8 }, { weight: 70, reps: 12, rpe: 8 }],
    sets: [newSet(1, { weight: 80, reps: 10, rpe: 7 }), newSet(2, { weight: 80, reps: 10, rpe: 8 }), newSet(3, { weight: 75, reps: 12, rpe: 8 })] },
  { id: 'curl', name: 'Bicep Curl', note: '',
    lastWeek: [{ weight: 12, reps: 12, rpe: 7 }, { weight: 12, reps: 10, rpe: 8 }],
    sets: [newSet(1, { weight: 14, reps: 12, rpe: 7 }), newSet(2, { weight: 14, reps: 10, rpe: 8 }), newSet(3, { weight: 12, reps: 12, rpe: 8 })] },
]

const exerciseDone = ex => ex.sets.length > 0 && ex.sets.every(x => x.completed)

function fmtElapsed(ms) {
  const s = Math.floor(ms / 1000)
  const h = Math.floor(s / 3600)
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

export default function WorkoutScreen() {
  const insets = useSafeAreaInsets()
  const { data: weeklyTemplates } = useLoad(api.getWeekPlan) // null until loaded
  const [sport, setSport] = useState('strength')
  const [mode, setMode] = useState('plan') // 'plan' = whole workout, 'focus' = one exercise at a time, 'review' = finish
  const [exercises, setExercises] = useState(INITIAL)
  const [current, setCurrent] = useState(0)
  const [toast, setToast] = useState('')
  const [pickerOpen, setPickerOpen] = useState(false)

  // Session clock: tick `now` every second while a session runs.
  const [startedAt, setStartedAt] = useState(null)
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!startedAt) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [startedAt])
  const sessionRunning = startedAt !== null
  const elapsed = startedAt ? fmtElapsed(now - startedAt) : '00:00'

  // Rest timer
  const [restSeconds, setRestSeconds] = useState(REST_OPTIONS[2])
  const [restOpen, setRestOpen] = useState(false)
  const rest = useTimer(restSeconds)

  const toastTimer = useRef(null)
  useEffect(() => () => clearTimeout(toastTimer.current), [])
  function showToast(msg) {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2000)
  }

  const totalSets = exercises.reduce((a, e) => a + e.sets.length, 0)
  const completedCount = exercises.reduce((a, e) => a + e.sets.filter(x => x.completed).length, 0)
  const totalVolume = exercises.reduce(
    (acc, e) => acc + e.sets.filter(x => x.completed).reduce((a, x) => a + (Number(x.weight) || 0) * (Number(x.reps) || 0), 0),
    0,
  )
  const progressPct = totalSets === 0 ? 0 : Math.round((completedCount / totalSets) * 100)
  const currentExercise = exercises[current] || null

  function beginRest() {
    setRestOpen(true)
    rest.reset(restSeconds)
    rest.start()
  }
  function dismissRest() {
    rest.stop()
    setRestOpen(false)
  }
  function addRest(sec) {
    const wasActive = rest.isActive
    rest.reset(Math.max(0, rest.timeRemaining + sec))
    if (wasActive) rest.start()
  }

  function startSession() {
    if (!startedAt) {
      setStartedAt(Date.now())
      setNow(Date.now())
    }
    setMode('focus')
    const i = exercises.findIndex(e => !exerciseDone(e))
    setCurrent(i === -1 ? 0 : i)
  }

  function go(delta) {
    const next = current + delta
    if (next < 0 || next >= exercises.length) return
    setCurrent(next)
    dismissRest()
  }

  // Immutable updates: replace exercise `ei` with fn(exercise).
  const updateEx = (ei, fn) => setExercises(list => list.map((e, i) => (i === ei ? fn(e) : e)))
  const updateSet = (ei, si, patch) => updateEx(ei, e => ({ ...e, sets: e.sets.map((x, i) => (i === si ? { ...x, ...patch } : x)) }))

  function toggleSet(ei, si) {
    const ex = exercises[ei]
    const completed = !ex.sets[si].completed
    updateSet(ei, si, { completed })
    if (completed && si < ex.sets.length - 1) beginRest()
    else if (!completed) dismissRest()
  }

  function addSet(ei) {
    updateEx(ei, e => {
      const last = e.sets[e.sets.length - 1]
      return { ...e, sets: [...e.sets, newSet(Date.now(), { weight: last?.weight || 0, reps: last?.reps || 0, rpe: last?.rpe || 7 })] }
    })
  }

  const removeSet = (ei, si) => updateEx(ei, e => ({ ...e, sets: e.sets.filter((_, i) => i !== si) }))

  function copyLastWeek(ei, si) {
    const r = exercises[ei].lastWeek[si]
    if (r) updateSet(ei, si, { weight: r.weight, reps: r.reps, rpe: r.rpe })
  }

  function addExercise() {
    setExercises(list => [...list, { id: `new_${Date.now()}`, name: 'New exercise', note: '', lastWeek: [], sets: [newSet(Date.now() + 1)] }])
  }

  function removeExercise(ei) {
    const left = exercises.length - 1
    setExercises(list => list.filter((_, i) => i !== ei))
    if (current >= left) setCurrent(Math.max(0, left - 1))
    if (!left) setMode('plan')
  }

  function loadTemplate(dayId, replace = false) {
    const tpl = weeklyTemplates?.[dayId]
    if (!tpl) return
    setSport(tpl.sport)
    const added = tpl.exercises.map(t => {
      const setCount = Number(t.sets) || 1
      return {
        id: `${dayId}_${t.id}_${Date.now()}`,
        name: t.name,
        note: t.reps ? `Target: ${setCount} × ${t.reps}` : '',
        lastWeek: [],
        sets: Array.from({ length: setCount }, (_, i) => newSet(Date.now() + i)),
      }
    })
    setExercises(list => (replace ? added : [...list, ...added]))
    setPickerOpen(false)
    showToast(`${tpl.title} loaded`)
  }

  function share() {
    const lines = exercises
      .map(ex => {
        const done = ex.sets.filter(x => x.completed)
        return done.length ? `${ex.name}: ${done.map(x => `${x.weight}kg × ${x.reps} @${x.rpe}`).join(', ')}` : null
      })
      .filter(Boolean)
    Share.share({ title: 'Workout', message: lines.join('\n') || 'No sets logged yet' }).catch(() => showToast('Link copied · share anywhere'))
  }

  function openReview() {
    dismissRest()
    setMode('review')
  }

  function finish() {
    dismissRest()
    setStartedAt(null)
    showToast('Workout saved')
    setTimeout(() => router.push('/journal'), 800)
  }

  const cardProps = (ex, ei, focus) => ({
    exercise: ex,
    index: ei,
    focus,
    onToggleSet: si => toggleSet(ei, si),
    onAddSet: () => addSet(ei),
    onRemoveSet: si => removeSet(ei, si),
    onCopyLast: si => copyLastWeek(ei, si),
    onRemove: () => removeExercise(ei),
    onUpdate: next => updateEx(ei, () => next),
  })

  const today = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date())
  const floatBottom = insets.bottom + space[3]
  const volumeLabel = `${Math.round(totalVolume).toLocaleString('en')} kg`

  // Finish review: one row per exercise with completed sets (top set = heaviest).
  const doneRows = exercises
    .map(ex => {
      const done = ex.sets.filter(x => x.completed)
      if (!done.length) return null
      const top = done.reduce((b, x) => (Number(x.weight) > Number(b.weight) ? x : b), done[0])
      return { name: ex.name, sets: done.length, reps: top.reps, weightKg: Number(top.weight) || 0 }
    })
    .filter(Boolean)

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Screen style={{ gap: space[4], paddingBottom: restOpen ? 160 : space[10] }}>
        {mode === 'plan' && (
          <>
            <Row gap={2}>
              <IconButton icon="back" label="Back" onPress={() => router.back()} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="h2">Workout</Text>
                <Text variant="dim">{today}</Text>
              </View>
              <IconButton icon="calendar-outline" label="Load from weekly plan" onPress={() => setPickerOpen(true)} />
              <IconButton icon="share-outline" label="Share workout" onPress={share} />
            </Row>

            <View style={{ gap: space[3] }}>
              <Row justify="space-between">
                <StatRow stats={[
                  ['Sets', `${completedCount}/${totalSets}`],
                  ['Exercises', exercises.length],
                  sessionRunning ? ['Time', elapsed] : ['Volume', volumeLabel],
                ]} />
                <SportIcon sport={sport} size="sm" />
              </Row>
              <ProgressBar pct={progressPct} />
            </View>

            {exercises.length > 0 && (
              <Button size="lg" onPress={startSession}>{sessionRunning ? `Resume · ${elapsed}` : 'Start workout'}</Button>
            )}

            <View>
              {exercises.map((ex, ei) => <ExerciseCard key={ex.id} {...cardProps(ex, ei, false)} />)}
              {!exercises.length && <EmptyState icon="barbell-outline" title="No exercises" description="Add one, or load a day from your weekly plan." />}
            </View>

            <Button variant="secondary" onPress={addExercise}>+ Add exercise</Button>
            {sessionRunning && <Button size="lg" onPress={openReview}>Finish workout</Button>}
          </>
        )}

        {mode === 'focus' && (
          <>
            <View style={{ gap: space[3] }}>
              <Row gap={2}>
                <IconButton icon="list" label="All exercises" onPress={() => setMode('plan')} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text variant="dim">Elapsed</Text>
                  <Text weight="bold" style={st.clock}>{elapsed}</Text>
                </View>
                <StatRow stats={[['Sets', `${completedCount}/${totalSets}`], ['Volume', volumeLabel]]} />
              </Row>
              <ProgressBar pct={progressPct} />
            </View>

            <Row justify="space-between">
              <IconButton icon="chevron-back" label="Previous exercise" onPress={() => go(-1)} style={current === 0 && { opacity: 0.3 }} />
              <View style={{ alignItems: 'center', gap: space[2] }}>
                <Text variant="overline">Exercise {current + 1} of {exercises.length}</Text>
                <Row gap={2}>
                  {exercises.map((ex, ei) => (
                    <Pressable key={ex.id} accessibilityLabel={ex.name} hitSlop={8} onPress={() => { setCurrent(ei); dismissRest() }}
                      style={[st.dot, exerciseDone(ex) && st.dotDone, ei === current && st.dotActive]} />
                  ))}
                </Row>
              </View>
              <IconButton icon="chevron-forward" label="Next exercise" onPress={() => go(1)} style={current >= exercises.length - 1 && { opacity: 0.3 }} />
            </Row>

            {!!currentExercise && <ExerciseCard key={currentExercise.id} {...cardProps(currentExercise, current, true)} />}

            {!!currentExercise && exerciseDone(currentExercise) && current < exercises.length - 1 && (
              <Button variant="secondary" onPress={() => go(1)}>Next: {exercises[current + 1].name}</Button>
            )}

            <View style={st.restPick}>
              <Text variant="overline">Rest</Text>
              <Row gap={1}>
                {REST_OPTIONS.map(o => (
                  <Chip key={o} size="sm" active={restSeconds === o} onPress={() => setRestSeconds(o)}>{o >= 60 ? `${o / 60} min` : `${o}s`}</Chip>
                ))}
              </Row>
            </View>

            <Button size="lg" onPress={openReview}>Finish workout</Button>
          </>
        )}

        {mode === 'review' && (
          <>
            <Row gap={2}>
              <IconButton icon="back" label="Back to workout" onPress={() => setMode('focus')} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="h2">Finish workout</Text>
                <Text variant="dim">{today}</Text>
              </View>
            </Row>

            <StatRow stats={[['Time', elapsed], ['Sets', `${completedCount}/${totalSets}`], totalVolume > 0 && ['Volume', volumeLabel]]} />
            {doneRows.length
              ? <ExerciseTable exercises={doneRows} kg />
              : <EmptyState icon="hourglass-outline" title="No completed sets" description="Complete at least one set to save this workout." />}
            {completedCount < totalSets && completedCount > 0 && (
              <Text variant="dim">{totalSets - completedCount} planned sets not done: only completed sets are saved.</Text>
            )}

            {/* ponytail: saving is a toast + back to Journal until the API has saveWorkout(). Upgrade: satisfaction + private note (journal §6.7). */}
            <Button size="lg" onPress={finish} disabled={!doneRows.length}>Save workout</Button>
            <Button variant="ghost" onPress={() => setMode('focus')}>Back to workout</Button>
          </>
        )}
      </Screen>

      {/* Rest timer bar, floats over the list */}
      {restOpen && (
        <View style={[st.restWrap, { bottom: floatBottom }]} pointerEvents="box-none">
        <View style={st.rest}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="dim">{rest.timeRemaining === 0 ? 'Rest over — go' : 'Rest'}</Text>
            <Text weight="bold" style={st.clock}>{rest.formattedTime}</Text>
          </View>
          <Row gap={1} wrap justify="flex-end">
            <Button size="sm" variant="secondary" onPress={() => addRest(-15)}>−15s</Button>
            <Button size="sm" variant="secondary" onPress={() => addRest(15)}>+15s</Button>
            <Button size="sm" variant="secondary" onPress={rest.toggle}>{rest.isActive ? 'Pause' : 'Resume'}</Button>
            <Button size="sm" onPress={dismissRest}>Skip</Button>
          </Row>
        </View>
        </View>
      )}

      {/* ponytail: own toast instead of <Toast> — it must float above the rest bar (Toast has a fixed bottom). */}
      {!!toast && (
        <View style={[st.restWrap, { bottom: floatBottom + (restOpen ? 90 : 0) }]} pointerEvents="none">
          <View style={st.toast}>
            <Text variant="small" weight="semibold" color={colors.accentInk}>{toast}</Text>
          </View>
        </View>
      )}

      {/* Weekly plan picker sheet */}
      <Modal visible={pickerOpen} transparent animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <View style={st.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setPickerOpen(false)} accessibilityLabel="Close" />
          <View style={[st.sheet, { paddingBottom: insets.bottom + space[6] }]}>
            <View style={st.handle} />
            <Row justify="space-between">
              <View>
                <Text variant="h3">Load from weekly plan</Text>
                <Text variant="dim">Use adds the day's exercises · Replace clears the list first</Text>
              </View>
              <IconButton icon="close" label="Close" onPress={() => setPickerOpen(false)} />
            </Row>
            <ScrollView>
              {WEEKDAYS.map((d, i) => {
                const tpl = weeklyTemplates?.[d.id]
                return (
                  <Row key={d.id} gap={3} style={[st.tpl, i > 0 && st.tplSep]}>
                    <Text variant="overline" style={{ width: 36 }}>{d.label}</Text>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text variant="small" weight="semibold" color={tpl ? colors.text : colors.textDim} numberOfLines={1}>{tpl?.title || 'Rest day'}</Text>
                      {!!tpl && <Text variant="dim">{tpl.exercises.length} exercises · {tpl.durationMin} min</Text>}
                    </View>
                    {!!tpl && (
                      <Row gap={1}>
                        <Button size="sm" variant="ghost" onPress={() => loadTemplate(d.id, true)}>Replace</Button>
                        <Button size="sm" onPress={() => loadTemplate(d.id)}>Use</Button>
                      </Row>
                    )}
                  </Row>
                )
              })}
            </ScrollView>
            <Pressable style={{ alignSelf: 'center', padding: space[2] }} onPress={() => { setPickerOpen(false); router.push('/templates') }} accessibilityRole="link">
              <Text variant="small" color={colors.textMuted} style={{ textDecorationLine: 'underline' }}>Edit weekly plan</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  )
}

function ProgressBar({ pct }) {
  return (
    <View style={st.bar} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }}>
      <View style={[st.barFill, { width: `${pct}%` }]} />
    </View>
  )
}

const st = StyleSheet.create({
  clock: { fontSize: 28, letterSpacing: -0.5, fontVariant: ['tabular-nums'] },
  bar: { height: 3, borderRadius: radius.pill, backgroundColor: colors.surface2, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: colors.accent },

  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.surface2 },
  dotDone: { backgroundColor: colors.textMuted },
  dotActive: { width: 18, backgroundColor: colors.accent },
  restPick: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3], paddingVertical: space[2] },

  restWrap: { position: 'absolute', left: space[4], right: space[4], alignItems: 'center' },
  rest: {
    width: '100%', maxWidth: 576, flexDirection: 'row', flexWrap: 'wrap',
    alignItems: 'center', gap: space[3], backgroundColor: colors.surface2, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderStrong,
    borderRadius: radius.lg, paddingVertical: space[3], paddingHorizontal: space[4],
  },
  toast: { backgroundColor: colors.accent, paddingVertical: space[3], paddingHorizontal: space[5], borderRadius: radius.md },

  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: {
    width: '100%', maxWidth: 576, maxHeight: '88%', backgroundColor: colors.bgElevated, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.borderStrong,
    borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingTop: space[3], paddingHorizontal: space[5], gap: space[3],
  },
  handle: { width: 36, height: 4, backgroundColor: colors.borderStrong, borderRadius: radius.pill, alignSelf: 'center' },
  tpl: { paddingVertical: space[3], minHeight: 56 },
  tplSep: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
})
