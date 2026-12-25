import type { JournalEntry, Routine } from 'shared/types'
import type { ApiContract } from 'shared/api'
import type { Ports, StoredPublicRoutine, StoredRoutine } from '@/api/ports'
import { ymd } from 'shared/domain/dates'
import { copyName, dropRoutine, editPlan, reschedule, validateRoutine } from 'shared/domain/plan'
import { newId } from '@/api/ids'

type RoutineApi = Pick<
  ApiContract,
  | 'getRoutines'
  | 'getRoutine'
  | 'saveRoutine'
  | 'duplicateRoutine'
  | 'deleteRoutine'
  | 'getPlan'
  | 'setPlannedRoutines'
  | 'reschedulePlanned'
  | 'getPublicRoutines'
  | 'getPublicRoutine'
  | 'saveToJournal'
  | 'rateRoutine'
>

const planId = () => newId('pr')

const withLastUsed = (r: StoredRoutine, entries: JournalEntry[]): Routine => ({
  ...r,
  lastUsed:
    entries
      .filter(e => e.templateId === r.id)
      .map(e => e.date)
      .sort()
      .at(-1) ?? null,
})

const asSeen = (p: StoredPublicRoutine, mine: StoredRoutine[]) => ({
  ...p,
  savedAs: mine.find(r => r.sourceId === p.id)?.id ?? null,
})

export function routineUseCases({
  journal,
  routines,
  plan,
  publicRoutines,
}: Pick<Ports, 'journal' | 'routines' | 'plan' | 'publicRoutines'>): RoutineApi {
  /** Lines without an id get a fresh one, so a copy never shares lines with its source. */
  const saveRoutine: RoutineApi['saveRoutine'] = async input => {
    const errors = validateRoutine(input)
    if (Object.keys(errors).length) throw Object.assign(new Error('Invalid routine'), { errors })
    const clean = {
      title: input.title.trim(),
      sport: input.sport,
      notes: input.notes.trim(),
      durationMin: input.durationMin,
      from: input.from ?? null,
      exercises: input.exercises.map(x => ({
        id: x.id ?? newId('rx'),
        name: x.name.trim(),
        sets: x.sets,
        reps: String(x.reps ?? '').trim(),
        mode: x.mode,
        restSec: x.restSec,
      })),
    }
    if (input.id) return withLastUsed(await routines.update(input.id, clean), await journal.list())
    const created = await routines.insert({ ...clean, sourceId: input.sourceId ?? null, createdAt: ymd(new Date()) })
    return { ...created, lastUsed: null }
  }

  return {
    async getRoutines() {
      const [list, entries] = await Promise.all([routines.list(), journal.list()])
      return list.map(r => withLastUsed(r, entries))
    },
    async getRoutine(id) {
      const [r, entries] = await Promise.all([routines.get(id), journal.list()])
      return r && withLastUsed(r, entries)
    },
    saveRoutine,
    async duplicateRoutine(id) {
      const all = await routines.list()
      const src = all.find(r => r.id === id)
      if (!src) throw new Error('Routine not found')
      const { id: _id, createdAt: _c, ...rest } = src
      return saveRoutine({
        ...rest,
        title: copyName(
          src.title,
          all.map(r => r.title),
        ),
        exercises: rest.exercises.map(({ id: _x, ...x }) => x),
      })
    },
    async deleteRoutine(id) {
      await plan.save(dropRoutine(await plan.get(), id, ymd(new Date())))
      await routines.remove(id)
    },

    getPlan: () => plan.get(),
    async setPlannedRoutines(date, routineIds, scope) {
      const [current, all] = await Promise.all([plan.get(), routines.list()])
      const known = routineIds.filter(id => all.some(r => r.id === id))
      return plan.save(editPlan(current, date, known, scope, planId))
    },
    /** Only past dates can be skipped or moved from, onto today or later. */
    async reschedulePlanned(routineId, from, to) {
      const today = ymd(new Date())
      if (from >= today || (to && to < today)) throw new Error('Invalid reschedule')
      return plan.save(reschedule(await plan.get(), routineId, from, to, planId))
    },

    async getPublicRoutines() {
      const [list, mine] = await Promise.all([publicRoutines.list(), routines.list()])
      return list.map(p => asSeen(p, mine))
    },
    async getPublicRoutine(id) {
      const [p, mine] = await Promise.all([publicRoutines.get(id), routines.list()])
      return p && asSeen(p, mine)
    },
    /** A personal, editable copy: attribution + sourceId; the public one is never touched by later edits. */
    async saveToJournal(publicId) {
      const [p, mine] = await Promise.all([publicRoutines.get(publicId), routines.list()])
      if (!p) throw new Error('Routine not found')
      const taken = mine.map(r => r.title)
      return saveRoutine({
        title: taken.includes(p.title) ? copyName(p.title, taken) : p.title,
        sport: p.sport,
        durationMin: p.durationMin,
        notes: p.description,
        from: { name: p.creator.name, username: p.creator.username },
        sourceId: p.id,
        exercises: p.exercises.map(({ id: _x, ...x }) => x),
      })
    },
    async rateRoutine(publicId, stars) {
      if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw new Error('Rating is 1 to 5 stars')
      const [p, mine] = await Promise.all([publicRoutines.rate(publicId, stars), routines.list()])
      return asSeen(p, mine)
    },
  }
}
