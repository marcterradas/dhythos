import { useCallback, useRef, useState } from 'react'
import { useFocusEffect } from 'expo-router'

// Runs `load()` (API calls + domain derivations) every time the screen gains focus, so data
// changed on another screen is fresh when you come back. Call `reload()` after a mutation.
// `load` must be stable: define it at module level, not as an inline arrow.
// If a reload fails, the data already on screen stays: `error` matters while `data` is null (see Loading).
// ponytail: no cache/dedupe. Upgrade path: TanStack Query.
export function useLoad(load) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const latest = useRef(0)
  const reload = useCallback(() => {
    const id = ++latest.current
    setError(null)
    // Only the newest request counts: a slow old answer must not cover a newer one.
    return load().then(
      d => id === latest.current && setData(d),
      e => id === latest.current && setError(e),
    )
  }, [load])
  useFocusEffect(
    useCallback(() => {
      reload()
    }, [reload]),
  )
  return { data, error, reload }
}
