import { useEffect, useState } from 'react'
import { Share } from 'react-native'
import { router } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import {
  clock,
  currentExercise,
  exerciseDone,
  elapsedMs,
  endRest,
  newExercise,
  previousSets,
  progress,
  restLeft,
  setStart,
  shiftRest,
  toggleRestPause,
  toggleSet,
} from 'shared/domain/session'
import { formatMinutes } from 'shared/domain/journal'
import { routineFromEntry } from 'shared/domain/plan'
import { recentExercises } from 'shared/domain/exercises'
import { kg } from '@/ui/format'
import { useT } from '@/ui/i18n'

async function loadWorkout() {
  const [session, history, exercises] = await Promise.all([
    api.getActiveWorkout(),
    api.getJournal(),
    api.getExercises(),
  ])
  return { session, history, exercises, recent: recentExercises(history) }
}

const leave = () => (router.canGoBack() ? router.back() : router.replace('/journal'))

// Active workout (brief §6.4–6.7). The session is the API's draft: every edit is saved straight away (§6.5),
// so leaving, coming back or reloading (web) resumes it. Timers are timestamps, not counters.
// `saved` = the entry once finished.
export function useWorkout() {
  const t = useT()
  const { data, reload } = useLoad(loadWorkout)
  const [session, setSession] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(null)
  const [routineId, setRoutineId] = useState(null) // routine created from the saved workout
  const [picking, setPicking] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const [loaded, setLoaded] = useState(null)

  if (data && data !== loaded) {
    setLoaded(data)
    setSession(data.session)
    setSaved(null) // the tab stays mounted: a refocus starts fresh, not on the last "saved" view
  }
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  if (!data || saved || !session)
    return { loading: !data, saved: saved && savedView(saved, t, routineId, setRoutineId), empty: !!data && !session }

  const { exercises, rest } = session
  const p = progress(session)
  const update = next => {
    setSession(next)
    api.saveActiveWorkout(next)
  }
  const updateEx = (id, fn) => update({ ...session, exercises: exercises.map(e => (e.id === id ? fn(e) : e)) })
  const setRest = r => update({ ...session, rest: r })
  const restMs = restLeft(rest, now)
  const at = currentExercise(session)
  const reach = at === -1 ? exercises.length - 1 : at // last exercise that can be logged
  const paused = rest?.leftMs != null
  const liveStart = setStart(session, now)

  const toggle = (e, si) => {
    const r = toggleSet(session, e.id, si, Date.now())
    setErrors(x => ({ ...x, [e.sets[si].id]: r.errors }))
    if (!Object.keys(r.errors).length) update(r.session)
  }
  const card = (e, i) => ({
    exercise: e,
    index: i,
    current: i === at,
    locked: i > reach,
    now,
    liveStart,
    errors,
    onUpdate: next => updateEx(e.id, () => next),
    onToggleSet: si => toggle(e, si),
  })

  return {
    title: session.title,
    clock: clock(elapsedMs(session, now)),
    sets: `${p.done}/${p.total}`,
    exercisesDone: `${exercises.filter(exerciseDone).length}/${exercises.length}`,
    pct: p.pct,
    leave,

    cards: exercises.map(card),
    noExercises: !exercises.length,
    openPicker: () => setPicking(true),

    // Finish saves straight away (no review form). Nothing ticked = nothing to save: offer discard instead.
    finishLabel: t(saving ? 'finish.saving' : 'workout.finish'),
    finish: async () => {
      if (saving) return
      if (!p.done) return setErrors(x => ({ ...x, save: 'empty' }))
      setSaving(true)
      try {
        setSaved(await api.finishWorkout({ satisfaction: null, reflection: '', untitled: t('session.workout') }))
      } catch (e) {
        setErrors(x => ({ ...x, save: e.message }))
      } finally {
        setSaving(false)
      }
    },
    nothingDone: errors.save === 'empty' && !p.done,
    saveError: errors.save && errors.save !== 'empty' ? t('workout.saveError') : null,
    discard: async () => {
      await api.discardActiveWorkout()
      router.replace('/journal')
    },

    rest: rest && {
      label: t(restMs === 0 ? 'workout.restOver' : paused ? 'workout.restPaused' : 'workout.rest'),
      clock: clock(restMs),
      minus: () => setRest(shiftRest(rest, -15, Date.now())),
      plus: () => setRest(shiftRest(rest, 15, Date.now())),
      pauseLabel: restMs > 0 ? t(paused ? 'resume.action' : 'workout.pause') : null,
      togglePause: () => setRest(toggleRestPause(rest, Date.now())),
      endLabel: t(restMs === 0 ? 'common.done' : 'workout.skip'),
      end: () => update(endRest(session, Date.now())),
    },

    picker: {
      visible: !!picking,
      onClose: () => setPicking(false),
      exercises: data.exercises,
      recent: data.recent,
      onAdd: list => {
        const stamp = Date.now()
        setPicking(false)
        update({
          ...session,
          exercises: [
            ...exercises,
            ...list.map((e, i) =>
              newExercise(e.name, `x${stamp}-${i}`, data.history, {
                mode: e.mode,
                // ponytail: sets can't be added mid-workout, so take last session's count (or 3). Upgrade: ask in the picker.
                count: previousSets(data.history, e.name).length || 3,
              }),
            ),
          ],
        })
      },
      onCreate: async form => {
        const created = await api.createExercise(form)
        reload()
        return created
      },
      onEdit: async ({ id, ...form }) => {
        await api.updateExercise(id, form)
        reload()
      },
      onToggleFavorite: async id => {
        await api.toggleFavoriteExercise(id)
        reload()
      },
    },
  }
}

// After saving: confirmation + next steps. The private note never goes into the share text.
function savedView(entry, t, routineId, setRoutineId) {
  return {
    title: entry.title,
    stats: [
      [t('stat.time'), formatMinutes(entry.durationMin)],
      [t('stat.exercises'), entry.exercises.length],
      entry.volumeKg && [t('stat.volume'), kg(entry.volumeKg)],
    ],
    view: () => router.replace(`/session/${entry.id}`),
    share: () =>
      Share.share({
        title: entry.title,
        message: [
          entry.title,
          ...entry.exercises.map(e =>
            t('workout.shareLine', { name: e.name, sets: t('count.sets', { count: e.sets.length }) }),
          ),
        ].join('\n'),
      }).catch(() => {}),
    back: () => router.replace('/journal'),
    canSaveRoutine: !!entry.exercises.length,
    routineLabel: t(routineId ? 'workout.editRoutine' : 'workout.saveRoutine'),
    routine: async () => {
      if (routineId) return router.push(`/routine/${routineId}`)
      const created = await api.saveRoutine(routineFromEntry(entry))
      setRoutineId(created.id)
    },
    routineNote: routineId && t('workout.routineSaved'),
  }
}
