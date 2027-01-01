import type { Goal, JournalEntry } from 'shared/types'
import type { ApiContract } from 'shared/api'
import type { Ports } from '@/api/ports'
import { ymd } from 'shared/domain/dates'
import { exerciseGoal, validateGoal, weeklyGoal } from 'shared/domain/goals'
import { editLoggedSets } from 'shared/domain/session'
import { validateVideo, withoutHiddenData } from 'shared/domain/video'

type JournalApi = Pick<
  ApiContract,
  | 'getJournal'
  | 'getJournalEntry'
  | 'createJournalEntry'
  | 'updateJournalEntry'
  | 'setEntryVideo'
  | 'getVideoUrl'
  | 'deleteJournalEntry'
  | 'getGoals'
  | 'saveGoal'
  | 'deleteGoal'
>

export const journalUseCases = ({ journal, goals }: Pick<Ports, 'journal' | 'goals'>): JournalApi => ({
  getJournal: () => journal.list(),
  getJournalEntry: id => journal.get(id),

  async createJournalEntry(entry) {
    // Done sessions can't be in the future: those are planned instead.
    if (!entry.title?.trim() || entry.date > ymd(new Date())) throw new Error('Invalid entry')
    return journal.insert(entry)
  },

  async updateJournalEntry(id, patch) {
    const rate = patch.satisfaction
    if (!patch.title?.trim() || (rate != null && !(Number.isInteger(rate) && rate >= 1 && rate <= 5)))
      throw new Error('Invalid edit')
    const sets = patch.exercises && editLoggedSets(patch.exercises)
    if (sets && Object.keys(sets.errors).length) throw new Error('Invalid sets')
    const next: Partial<JournalEntry> = {
      title: patch.title.trim(),
      notes: patch.notes?.trim() ?? '',
      satisfaction: rate ?? null,
    }
    if (sets) Object.assign(next, { exercises: sets.exercises, volumeKg: sets.volumeKg || undefined })
    return journal.update(id, next)
  },

  async setEntryVideo(id, video) {
    if (video && validateVideo(video)) throw new Error('Invalid video')
    return journal.setVideo(id, video && { ...video, bytes: withoutHiddenData(video.bytes) })
  },
  getVideoUrl: path => journal.videoUrl(path),
  deleteJournalEntry: id => journal.remove(id),

  getGoals: () => goals.list(),

  async saveGoal(input) {
    const errors = validateGoal(input)
    if (Object.keys(errors).length) throw Object.assign(new Error('Invalid goal'), { errors })
    const { id, ...fields } = input
    const all = await goals.list()
    const same: Goal | null | undefined = id
      ? all.find(g => g.id === id)
      : input.type === 'weekly'
        ? weeklyGoal(all)
        : exerciseGoal(all, input.exercise)
    if (id && !same) throw new Error('Goal not found')
    return same
      ? goals.replace({ ...fields, id: same.id, startDate: same.startDate })
      : goals.insert({ ...fields, startDate: ymd(new Date()) })
  },

  deleteGoal: id => goals.remove(id),
})
