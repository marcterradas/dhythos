import type { DraftStore } from '@/api/ports'
import { storedUserId } from '@/api/adapters/supabase/client'

// One draft per account: logging out keeps it, and the next person on this device doesn't see it.
const key = () => `fj.activeWorkout.${storedUserId()}`

export const draft: DraftStore = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(key()) ?? 'null')
    } catch {
      return null
    }
  },
  set(session) {
    if (session) localStorage.setItem(key(), JSON.stringify(session))
    else localStorage.removeItem(key())
  },
}
