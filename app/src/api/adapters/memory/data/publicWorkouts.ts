import type { Workout } from 'shared/types'
// ponytail: mock athletes carry no routine of their own — each gets a stable slice of the
// user's own routines so their profile has something real to copy. Real data replaces this.
import { routines } from '@/api/adapters/memory/data/routines'

const POOL: Workout[] = routines
  .filter(r => !r.from)
  .map(({ id, title, sport, durationMin, exercises }) => ({ id, title, sport, durationMin, exercises }))

/** Three workouts for a handle, same three every time. */
export function workoutsOf(handle = '') {
  const seed = [...handle].reduce((a, c) => a + c.charCodeAt(0), 0)
  return [0, 1, 2].map(i => POOL[(seed + i) % POOL.length])
}
