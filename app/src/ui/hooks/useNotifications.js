import { router } from 'expo-router'
import { api } from '@/api'
import { useAction } from '@/ui/hooks/useAction'
import { useLoad } from '@/ui/hooks/useLoad'

const ABOUT_POST = ['like', 'comment']

const linkOf = n =>
  ABOUT_POST.includes(n.type) && n.postId ? `/post/${n.postId}` : n.actor ? `/u/${n.actor.username}` : null

export function useNotifications() {
  const { data, error, reload } = useLoad(api.getNotifications)
  const { act, error: saveError } = useAction(reload)

  // Opening it never waits for the mark: that one can fail quietly.
  function open(n) {
    const saving = n.read ? null : api.markNotificationRead(n.id).catch(() => {})
    const href = linkOf(n)
    if (href) router.push(href)
    else saving?.then(reload)
  }
  const answer = (n, on) => act(() => api.setFollower(n.actor.id, on))

  return {
    loading: !data,
    error,
    retry: reload,
    saveError,
    unread: (data ?? []).some(n => !n.read),
    markAllRead: () => act(api.markAllNotificationsRead),
    items: (data ?? []).map(n => ({
      ...n,
      open: () => open(n),
      accept: n.type === 'request' ? () => answer(n, true) : null,
      decline: n.type === 'request' ? () => answer(n, false) : null,
    })),
  }
}
