import { useState } from 'react'
import { POSTS_PAGE } from 'shared/domain/posts'

// How many posts a list asks for. `showMore(posts)` = handler of the "Show more" button, null when that was all.
// ponytail: showing more asks for the whole list again, longer. Always up to date, no pages to merge.
// Upgrade: a cursor (only the next page), once people scroll through hundreds.
export function usePostLimit() {
  const [limit, setLimit] = useState(POSTS_PAGE)
  return { limit, showMore: posts => (posts?.length >= limit ? () => setLimit(limit + POSTS_PAGE) : null) }
}
