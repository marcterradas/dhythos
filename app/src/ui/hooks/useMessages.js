import { useState } from 'react'
import { api } from '@/api'
import { validateMessage } from 'shared/domain/messages'
import { useLoad } from '@/ui/hooks/useLoad'
import { useWide } from '@/ui/hooks/useWide'
import { messageTime } from '@/ui/format'
import { useT } from '@/ui/i18n'

const loadConversations = () => api.getConversations()

// Chat: conversation list + one open thread. Wide: side by side, first conversation open by default.
// Phone: the list, or the open thread with a back button (same route, local state).
// ponytail: no live updates (no realtime, refetch on focus/send). Upgrade: Supabase Realtime channel per conversation.
export function useMessages() {
  const t = useT()
  const wide = useWide()
  const { data, reload } = useLoad(loadConversations)
  const [openId, setOpenId] = useState(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState(null)

  const selectedId = openId ?? (wide ? data?.[0]?.id : null)
  const conversations = (data ?? []).map(c => {
    const last = c.messages.at(-1)
    return {
      ...c,
      unread: c.id === selectedId ? 0 : c.unread,
      preview: last ? (last.isMe ? t('chat.you', { text: last.text }) : last.text) : '',
      time: last ? messageTime(last.createdAt) : '',
      newestFirst: c.messages.map(m => ({ ...m, time: messageTime(m.createdAt) })).reverse(),
    }
  })
  const open = conversations.find(c => c.id === selectedId) ?? null

  const select = async id => {
    setOpenId(id)
    setDraft('')
    setError(null)
    await api.markConversationRead(id)
    reload()
  }

  const send = async () => {
    const code = validateMessage(draft)
    if (code) return setError(t(`error.message.${code}`))
    setError(null)
    setDraft('')
    await api.sendMessage(open.id, draft)
    reload()
  }

  return {
    loading: !data,
    wide,
    conversations,
    open,
    selectedId,
    select,
    close: () => setOpenId(null),
    draft,
    setDraft,
    send,
    canSend: draft.trim().length > 0,
    error,
  }
}
