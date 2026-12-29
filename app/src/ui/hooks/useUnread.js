import { useEffect, useState } from 'react'
import { usePathname } from 'expo-router'
import { api } from '@/api'

// Is there an unread notification? Asked again on every navigation, for the sidebar, which gets no focus events.
export function useUnread(enabled) {
  const pathname = usePathname()
  const [unread, setUnread] = useState(false)
  useEffect(() => {
    if (!enabled) return
    let live = true
    api.hasUnreadNotifications().then(
      u => live && setUnread(u),
      () => {}, // no connection: keep what it showed
    )
    return () => {
      live = false
    }
  }, [enabled, pathname])
  return unread
}
