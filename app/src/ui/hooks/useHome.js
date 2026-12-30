import { useCallback, useState } from 'react'
import { api } from '@/api'
import { useFollow } from '@/ui/hooks/useFollow'
import { useLoad } from '@/ui/hooks/useLoad'
import { usePostLimit } from '@/ui/hooks/usePostLimit'

async function loadHome(limit) {
  const [me, posts, suggestions] = await Promise.all([api.getMe(), api.getFeed(limit), api.getSuggestions()])
  return { me, posts, suggestions: suggestions.slice(0, 4) }
}

// Home timeline + suggested athletes with follow toggles.
// suggestAfter = post index the suggestions card follows: random 3rd–6th post, fixed per mount, clamped to short feeds.
export function useHome() {
  const { limit, showMore } = usePostLimit()
  const { data, error, reload } = useLoad(useCallback(() => loadHome(limit), [limit]))
  const rowOf = useFollow()
  const [slot] = useState(() => 2 + Math.floor(Math.random() * 4))
  return {
    loading: !data,
    error,
    retry: reload,
    me: data?.me,
    posts: data?.posts ?? [],
    showMore: showMore(data?.posts),
    suggestAfter: Math.min(slot, (data?.posts.length ?? 0) - 1),
    suggestions: (data?.suggestions ?? []).map(rowOf),
  }
}
