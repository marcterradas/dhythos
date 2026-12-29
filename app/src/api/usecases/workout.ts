import type { JournalEntry, Session, StartFrom, Workout } from 'shared/types'
import type { ApiContract } from 'shared/api'
import type { Ports } from '@/api/ports'
import { completedOnly, endOf, entryFromSession, isAbandoned, startSession } from 'shared/domain/session'

type WorkoutApi = Pick<
  ApiContract,
  'getActiveWorkout' | 'startWorkout' | 'saveActiveWorkout' | 'discardActiveWorkout' | 'finishWorkout'
>
type Source = Pick<Workout, 'title' | 'sport' | 'exercises'> & { templateId?: string }

export function workoutUseCases({
  draft,
  journal,
  routines,
}: Pick<Ports, 'draft' | 'journal' | 'routines'>): WorkoutApi {
  /** Saved first, cleared after: a failed save (no signal) keeps the workout on the device. */
  async function store(session: Session, feedback: Parameters<typeof entryFromSession>[1]) {
    const entry = entryFromSession(session, feedback, endOf(session, Date.now())) as JournalEntry
    const saved = await journal.insert(entry)
    if (draft.get()?.id === session.id) draft.set(null)
    return saved
  }

  // ponytail: checked on read, no timer.
  /** An abandoned workout is saved as it stood at its last ticked set, or dropped if empty. No signal: next time. */
  async function closeAbandoned() {
    const session = draft.get()
    if (!session || !isAbandoned(session, Date.now())) return
    if (completedOnly(session.exercises).length) await store(session, {}).catch(() => {})
    else draft.set(null)
  }

  async function sourceOf(from: StartFrom, history: JournalEntry[]): Promise<Source | null> {
    if (from.kind === 'routine') {
      const r = await routines.get(from.id)
      return r && { ...r, templateId: r.id }
    }
    const e = from.kind === 'repeat' && history.find(x => x.id === from.id)
    if (!e) return null
    return {
      title: e.title,
      sport: e.sport,
      templateId: e.templateId ?? undefined,
      exercises: (e.exercises ?? []).map(x => ({ name: x.name, sets: x.sets.length, reps: '', mode: x.mode })),
    }
  }

  return {
    async getActiveWorkout() {
      await closeAbandoned()
      return draft.get()
    },

    async startWorkout(from, untitled) {
      await closeAbandoned()
      // Without signal the workout starts all the same, only without last time's numbers.
      const history = await journal.list().catch(e => {
        if (from.kind === 'repeat') throw e
        return []
      })
      const src = await sourceOf(from, history)
      const running = draft.get()
      if (running) return running // never silently overwrite a running workout
      const session = startSession(
        {
          title: src?.title || untitled,
          sport: src?.sport ?? 'strength',
          templateId: src?.templateId ?? null,
          lines: src?.exercises ?? [],
        },
        history,
        Date.now(),
      )
      draft.set(session)
      return session
    },

    async saveActiveWorkout(session) {
      if (draft.get()?.id === session.id) draft.set({ ...session, touchedAt: Date.now() })
      return draft.get() ?? session
    },

    async discardActiveWorkout() {
      draft.set(null)
    },

    async finishWorkout(feedback) {
      const session = draft.get()
      if (!session) throw new Error('No workout in progress')
      if (!completedOnly(session.exercises).length) throw new Error('Complete at least one set to save')
      return store(session, feedback)
    },
  }
}
