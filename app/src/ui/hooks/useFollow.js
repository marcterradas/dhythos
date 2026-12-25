import { useState } from 'react'
import { api } from '@/api'

// Follow buttons of a suggestions list: change at once, roll back if saving fails.
// The list itself is refetched on focus, so someone you just followed keeps their row (and an undo) until then.
export function useFollow() {
  const [followed, setFollowed] = useState(() => new Set())
  const show = (id, on) =>
    setFollowed(prev => {
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  return {
    isFollowed: id => followed.has(id),
    toggleFollow: id => {
      const on = !followed.has(id)
      show(id, on)
      api.setFollow(id, on).catch(() => show(id, !on))
    },
  }
}
