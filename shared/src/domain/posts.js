// Post and comment rules. Error codes, translated by the UI.
import { exerciseRow } from 'shared/domain/journal'

export const COMMENT_MAX = 500
export const POST_TITLE_MAX = 100
export const POST_TEXT_MAX = 2000
export const POST_PHOTOS_MAX = 4
/** Posts asked for at a time; a list that comes back full may have more. */
export const POSTS_PAGE = 20

/** → 'required' | 'tooLong' | null */
export function validateComment(text) {
  if (!text?.trim()) return 'required'
  return text.trim().length > COMMENT_MAX ? 'tooLong' : null
}

/**
 * field → error code; empty = valid. The text and the photos are optional.
 * @param {{ title: string, text?: string, photos?: unknown[] }} post
 */
export function validatePost({ title, text = '', photos = [] }) {
  const errors = {}
  if (!title?.trim()) errors.title = 'required'
  else if (title.trim().length > POST_TITLE_MAX) errors.title = 'tooLong'
  if (text.trim().length > POST_TEXT_MAX) errors.text = 'tooLong'
  if (photos.length > POST_PHOTOS_MAX) errors.photos = 'tooMany'
  return errors
}

/**
 * What a journal entry shares: sport, title, totals and one line per exercise. Built field by field, so whatever stays
 * private (notes, mood, effort, satisfaction) can't slip in. Warm-ups don't count.
 */
export function postFromEntry(entry) {
  const stats = {}
  for (const k of ['durationMin', 'distanceKm', 'volumeKg']) if (entry[k] > 0) stats[k] = entry[k]
  return {
    sport: entry.sport,
    title: entry.title.trim().slice(0, POST_TITLE_MAX),
    stats,
    exercises: (entry.exercises ?? [])
      .map(exerciseRow)
      .filter(x => x.sets > 0)
      .map(({ name, sets, reps, weightKg }) => ({ name, sets, reps, weightKg })),
  }
}
