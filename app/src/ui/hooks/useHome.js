import { useState } from 'react'
import { api } from '@/api'
import { useFollow } from '@/ui/hooks/useFollow'
import { useLoad } from '@/ui/hooks/useLoad'

async function loadHome() {
  const [me, posts, suggestions] = await Promise.all([api.getMe(), api.getFeed(), api.getSuggestions()])
  return { me, posts, suggestions: suggestions.slice(0, 4) }
}

// Home timeline + suggested athletes with follow toggles.
// suggestAfter = post index the suggestions card follows: random 3rd–6th post, fixed per mount, clamped to short feeds.
export function useHome() {
  const { data, error, reload } = useLoad(loadHome)
  const { isFollowed, toggleFollow } = useFollow()
  const [slot] = useState(() => 2 + Math.floor(Math.random() * 4))
  return {
    loading: !data,
    error,
    retry: reload,
    me: data?.me,
    posts: data?.posts ?? [],
    suggestAfter: Math.min(slot, (data?.posts.length ?? 0) - 1),
    suggestions: (data?.suggestions ?? []).map(u => ({
      ...u,
      href: `/u/${u.username}`,
      following: isFollowed(u.id),
      toggle: () => toggleFollow(u.id),
    })),
  }
}
