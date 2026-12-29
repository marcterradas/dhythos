import { useState } from 'react'
import { api } from '@/api'
import { useAction } from '@/ui/hooks/useAction'
import { useLoad } from '@/ui/hooks/useLoad'

export function useSettings() {
  const { data: me, reload } = useLoad(api.getMe)
  const { act, error } = useAction(reload)
  // ponytail: local state only, no push notifications yet.
  const [push, setPush] = useState(true)
  const isPublic = !!me && !me.isPrivate
  return {
    me,
    error,
    toggles: [
      { key: 'push', on: push, onPress: () => setPush(!push) },
      {
        key: 'publicProfile',
        hint: isPublic ? 'settings.publicHint' : 'settings.privateHint',
        on: isPublic,
        disabled: !me,
        onPress: () => act(() => api.updateMe({ isPrivate: isPublic })),
      },
    ],
  }
}
