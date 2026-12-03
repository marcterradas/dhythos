import { useEffect, useState } from 'react'
import { Share } from 'react-native'
import { router } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import {
  addSet,
  clock,
  copyPrevious,
  elapsedMs,
  finishSummary,
  newExercise,
  progress,
  restLeft,
  shiftRest,
  toggleRestPause,
  toggleSet,
} from 'shared/domain/session'
import { formatMinutes } from 'shared/domain/journal'
import { recentExercises } from 'shared/domain/exercises'
import { kg } from '@/ui/format'

async function loadWorkout() {
  const [session, history, exercises] = await Promise.all([
    api.getActiveWorkout(),
    api.getJournal(),
    api.getExercises(),
  ])
  return { session, history, exercises, recent: recentExercises(history) }
}

const exDone = e => e.sets.length > 0 && e.sets.every(s => s.completed)
const leave = () => (router.canGoBack() ? router.back() : router.replace('/journal'))

// Active workout (brief §6.4–6.7). The session is the API's draft: every edit is saved straight away (§6.5),
// so leaving, coming back or reloading (web) resumes it. Timers are timestamps, not counters.
// mode: 'plan' = whole list, 'focus' = one exercise at a time, 'review' = finish. `saved` = the entry once finished.
export function useWorkout() {
  const { data, reload } = useLoad(loadWorkout)
  const [session, setSession] = useState(null)
  const [mode, setMode] = useState('plan')
  const [current, setCurrent] = useState(0)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(null)
  const [picking, setPicking] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const [loaded, setLoaded] = useState(null)

  if (data && data !== loaded) {
    setLoaded(data)
    setSession(data.session)
  }
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  if (!data || saved || !session) return { loading: !data, saved: saved && savedView(saved), empty: !!data && !session }

  const { exercises, rest } = session
  const p = progress(session)
  const update = next => {
    setSession(next)
    api.saveActiveWorkout(next)
  }
  const updateEx = (id, fn) => update({ ...session, exercises: exercises.map(e => (e.id === id ? fn(e) : e)) })
  const setRest = r => update({ ...session, rest: r })
  const restMs = restLeft(rest, now)
  const ex = exercises[current]
  const paused = rest?.leftMs != null

  const toggle = (e, si) => {
    // eslint-disable-next-line react-hooks/purity -- runs on press (event handler), not during render
    const r = toggleSet(session, e.id, si, Date.now())
    setErrors(x => ({ ...x, [e.sets[si].id]: r.errors }))
    if (!Object.keys(r.errors).length) update(r.session)
  }
  const move = (i, delta) => {
    const list = [...exercises]
    ;[list[i], list[i + delta]] = [list[i + delta], list[i]]
    update({ ...session, exercises: list })
  }
  const removeEx = id => {
    const left = exercises.filter(e => e.id !== id)
    update({ ...session, exercises: left })
    if (current >= left.length) setCurrent(Math.max(0, left.length - 1))
    if (!left.length) setMode('plan')
  }
  const card = (e, i, focus) => ({
    exercise: e,
    index: i,
    focus,
    errors,
    first: i === 0,
    last: i === exercises.length - 1,
    onUpdate: next => updateEx(e.id, () => next),
    onToggleSet: si => toggle(e, si),
    onAddSet: () => updateEx(e.id, x => addSet(x, Date.now())),
    onRemoveSet: si => updateEx(e.id, x => ({ ...x, sets: x.sets.filter((_, j) => j !== si) })),
    onCopyPrevious: si => updateEx(e.id, x => copyPrevious(x, si)),
    onMove: d => move(i, d),
    onRemove: () => removeEx(e.id),
  })

  return {
    mode,
    title: session.title,
    setTitle: title => update({ ...session, title }),
    status: `${clock(elapsedMs(session, now))} · ${p.done}/${p.total} sets`,
    pct: p.pct,
    leave,
    toReview: () => setMode('review'),
    toPlan: () => setMode('plan'),

    cards: exercises.map((e, i) => card(e, i, false)),
    noExercises: !exercises.length,
    startFocus: () => {
      setCurrent(
        Math.max(
          0,
          exercises.findIndex(e => !exDone(e)),
        ),
      )
      setMode('focus')
    },
    openPicker: () => setPicking(true),

    focus: ex && {
      card: card(ex, current, true),
      label: `Exercise ${current + 1} of ${exercises.length}`,
      dots: exercises.map((e, i) => ({
        key: e.id,
        name: e.name,
        done: exDone(e),
        active: i === current,
        onPress: () => setCurrent(i),
      })),
      atFirst: current === 0,
      atLast: current >= exercises.length - 1,
      prev: () => setCurrent(c => Math.max(0, c - 1)),
      next: () => setCurrent(c => Math.min(exercises.length - 1, c + 1)),
      nextLabel: exDone(ex) && current < exercises.length - 1 ? `Next: ${exercises[current + 1].name}` : null,
    },

    review: {
      summary: finishSummary(session, data.history, now),
      saving,
      error: errors.save ? `${errors.save}. Your workout is still here; try again.` : null,
      save: async feedback => {
        if (saving) return
        setSaving(true)
        try {
          setSaved(await api.finishWorkout(feedback))
        } catch (e) {
          setErrors({ save: e.message })
        } finally {
          setSaving(false)
        }
      },
      discard: async () => {
        await api.discardActiveWorkout()
        router.replace('/journal')
      },
    },

    rest: rest && {
      label: restMs === 0 ? 'Rest over, go' : paused ? 'Rest paused' : 'Rest',
      clock: clock(restMs),
      minus: () => setRest(shiftRest(rest, -15, Date.now())),
      plus: () => setRest(shiftRest(rest, 15, Date.now())),
      pauseLabel: restMs > 0 ? (paused ? 'Resume' : 'Pause') : null,
      togglePause: () => setRest(toggleRestPause(rest, Date.now())),
      endLabel: restMs === 0 ? 'Done' : 'Skip',
      end: () => setRest(null),
    },

    picker: {
      visible: picking,
      onClose: () => setPicking(false),
      exercises: data.exercises,
      recent: data.recent,
      onAdd: list => {
        const t = Date.now()
        update({
          ...session,
          exercises: [
            ...exercises,
            ...list.map((e, i) => newExercise(e.name, `x${t}-${i}`, data.history, { mode: e.mode })),
          ],
        })
        setPicking(false)
      },
      onCreate: async form => {
        const created = await api.createExercise(form)
        reload()
        return created
      },
      onToggleFavorite: async id => {
        await api.toggleFavoriteExercise(id)
        reload()
      },
    },
  }
}

// After saving: confirmation + next steps. The private note never goes into the share text.
function savedView(entry) {
  return {
    title: entry.title,
    stats: [
      ['Time', formatMinutes(entry.durationMin)],
      ['Exercises', entry.exercises.length],
      entry.volumeKg && ['Volume', kg(entry.volumeKg)],
    ],
    view: () => router.replace(`/session/${entry.id}`),
    share: () =>
      Share.share({
        title: entry.title,
        message: [entry.title, ...entry.exercises.map(e => `${e.name}: ${e.sets.length} sets`)].join('\n'),
      }).catch(() => {}),
    back: () => router.replace('/journal'),
  }
}
