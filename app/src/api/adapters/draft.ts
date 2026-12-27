import type { DraftStore } from '@/api/ports'

const KEY = 'fj.activeWorkout'

// Kept as text, so callers always get a copy and can't change the draft by accident.
// ponytail: persisted on the web only; on a phone it lasts until the app is closed. Upgrade: the same
// on-device storage the login session will need.
let text: string | null = null

export const draft: DraftStore = {
  get() {
    try {
      return JSON.parse((globalThis.localStorage ? globalThis.localStorage.getItem(KEY) : text) ?? 'null')
    } catch {
      return null
    }
  },
  set(session) {
    text = session && JSON.stringify(session)
    if (text) globalThis.localStorage?.setItem(KEY, text)
    else globalThis.localStorage?.removeItem(KEY)
  },
}
