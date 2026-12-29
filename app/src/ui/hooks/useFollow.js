import { useRef, useState } from 'react'
import { api } from '@/api'

/** What the follow button of someone says: text key + look. */
export const followButton = state => ({
  followKey: { none: 'common.follow', requested: 'common.requested', following: 'common.following' }[state],
  followVariant: state === 'none' ? 'secondary' : 'ghost',
})

// Follow buttons of a suggestions list: change at once, roll back if saving fails.
// The list itself is refetched on focus, so someone you just followed keeps their row (and an undo) until then.
export function useFollow() {
  const [states, setStates] = useState({})
  const busy = useRef(new Set())
  const show = (id, state) => setStates(x => ({ ...x, [id]: state }))

  async function toggle(user) {
    if (busy.current.has(user.id)) return
    busy.current.add(user.id)
    const before = states[user.id] ?? 'none'
    const on = before === 'none'
    show(user.id, on ? (user.isPrivate ? 'requested' : 'following') : 'none')
    try {
      show(user.id, await api.setFollow(user.id, on))
    } catch {
      show(user.id, before)
    } finally {
      busy.current.delete(user.id)
    }
  }

  /** Suggestion → row of the list. */
  return user => ({
    ...user,
    href: `/u/${user.username}`,
    ...followButton(states[user.id] ?? 'none'),
    toggle: () => toggle(user),
  })
}
