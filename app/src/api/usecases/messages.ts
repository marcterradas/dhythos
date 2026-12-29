import type { ApiContract } from 'shared/api'
import type { Ports } from '@/api/ports'
import { validateMessage } from 'shared/domain/messages'

type MessageApi = Pick<
  ApiContract,
  | 'getNotifications'
  | 'hasUnreadNotifications'
  | 'markNotificationRead'
  | 'markAllNotificationsRead'
  | 'getConversations'
  | 'markConversationRead'
  | 'sendMessage'
>

export const messageUseCases = ({
  notifications,
  conversations,
}: Pick<Ports, 'notifications' | 'conversations'>): MessageApi => ({
  getNotifications: () => notifications.list(),
  hasUnreadNotifications: () => notifications.hasUnread(),
  markNotificationRead: id => notifications.markRead(id),
  markAllNotificationsRead: () => notifications.markAllRead(),
  getConversations: () => conversations.list(),
  markConversationRead: id => conversations.markRead(id),
  async sendMessage(conversationId, text) {
    if (validateMessage(text)) throw new Error('Invalid message')
    return conversations.send(conversationId, text.trim())
  },
})
