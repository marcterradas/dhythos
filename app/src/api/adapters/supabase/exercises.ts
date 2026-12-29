// The exercise catalogue (same for everyone, read only) and my favorites.
import type { Exercise } from 'shared/types'
import type { ExerciseRepo } from '@/api/ports'
import { EXERCISE, fromRow } from '@/api/adapters/supabase/columns'
import { run, storedUserId, supabase } from '@/api/adapters/supabase/client'

// Thumbnails bundled in the app, by the name in the `image` column. Credit and licence: app/assets/exercises/CREDITS.md.
const IMAGES: Record<string, number> = {
  'bench-press': require('@assets/exercises/bench-press.jpg'),
  deadlift: require('@assets/exercises/deadlift.jpg'),
  dips: require('@assets/exercises/dips.jpg'),
  'face-pulls': require('@assets/exercises/face-pulls.jpg'),
  lunges: require('@assets/exercises/lunges.jpg'),
  'overhead-press': require('@assets/exercises/overhead-press.jpg'),
  plank: require('@assets/exercises/plank.jpg'),
  'pull-up': require('@assets/exercises/pull-up.jpg'),
  'romanian-deadlift': require('@assets/exercises/romanian-deadlift.jpg'),
  squat: require('@assets/exercises/squat.jpg'),
}
/** Bundled name, https address, or a name this version of the app doesn't have yet (no picture). */
const imageOf = (image?: string) => (image?.startsWith('https://') ? { uri: image } : IMAGES[image ?? ''])

type Stored = { rows: any[]; favorites: string[] }
const key = () => `fj.exercises.${storedUserId()}`

/** The last list is kept on the device: in a gym without signal you can still add exercises to a workout. */
async function load(): Promise<Stored> {
  try {
    // No retries: they take seconds, and there is a copy.
    const [rows, favorites] = await Promise.all([
      run(supabase.from('exercises').select().order('name').retry(false)),
      run(supabase.from('exercise_favorites').select('exercise_id').retry(false)),
    ])
    const fresh = { rows, favorites: favorites.map((f: any) => f.exercise_id) }
    localStorage.setItem(key(), JSON.stringify(fresh))
    return fresh
  } catch (e) {
    const kept = localStorage.getItem(key())
    if (!kept) throw e
    return JSON.parse(kept)
  }
}

export const exercises: ExerciseRepo = {
  async list() {
    const { rows, favorites } = await load()
    return rows.map(
      row =>
        ({
          id: row.id,
          ...fromRow(EXERCISE, row),
          image: imageOf(row.image),
          favorite: favorites.includes(row.id),
        }) as Exercise,
    )
  },
  async setFavorite(id, on) {
    const table = supabase.from('exercise_favorites')
    await run(
      on
        ? table.upsert({ user_id: storedUserId(), exercise_id: id }, { ignoreDuplicates: true })
        : table.delete().eq('exercise_id', id),
    )
  },
}
