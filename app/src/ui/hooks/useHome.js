import { useState } from 'react'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'

async function loadHome() {
  const [me, posts, suggestions] = await Promise.all([api.getMe(), api.getFeed(), api.getSuggestions()])
  return { me, posts, suggestions: suggestions.slice(0, 4) }
}

// Home timeline + suggested athletes with follow toggles.
// suggestAfter = post index the suggestions card follows: random 3rd–6th post, fixed per mount, clamped to short feeds.
// ponytail: follow is local state until the API has followUser().
export function useHome() {
  const { data } = useLoad(loadHome)
  const [followed, setFollowed] = useState(() => new Set())
  const [slot] = useState(() => 2 + Math.floor(Math.random() * 4))
  const toggleFollow = id =>
    setFollowed(prev => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })
  return {
    loading: !data,
    me: data?.me,
    posts: data?.posts ?? [],
    suggestAfter: Math.min(slot, (data?.posts.length ?? 0) - 1),
    suggestions: (data?.suggestions ?? []).map(u => ({
      ...u,
      href: `/u/${u.username}`,
      following: followed.has(u.id),
      toggle: () => toggleFollow(u.id),
    })),
  }
}
