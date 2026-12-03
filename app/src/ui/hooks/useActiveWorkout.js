import { useEffect, useState } from 'react'
import { usePathname } from 'expo-router'
import { api } from '@/api'

// The running workout (or null), refetched on every navigation so the resume strip appears/disappears
// as soon as a workout starts or ends. For layouts, which don't get focus events like screens.
export function useActiveWorkout() {
  const pathname = usePathname()
  const [session, setSession] = useState(null)
  useEffect(() => {
    let live = true
    api.getActiveWorkout().then(s => live && setSession(s))
    return () => {
      live = false
    }
  }, [pathname])
  return session
}
