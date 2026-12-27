import type { Conversation } from 'shared/types'
import { ago } from '@/api/adapters/memory/data/ago'
export const conversations: Conversation[] = [
  {
    id: '1',
    name: 'User 19',
    avatar: null,
    unread: 2,
    messages: [
      { id: '1', text: 'Hey User 19, are we still on for leg day?', isMe: true, createdAt: ago(30) },
      { id: '2', text: 'Absolutely! I am ready to crush it.', isMe: false, createdAt: ago(25) },
      { id: '3', text: 'See you at the gym tomorrow!', isMe: false, createdAt: ago(24) },
    ],
  },
  {
    id: '2',
    name: 'User 20',
    avatar: null,
    unread: 0,
    messages: [
      { id: '1', text: 'Check out my latest video, how is my form?', isMe: true, createdAt: ago(26 * 60) },
      { id: '2', text: 'Looking solid. Keep your chest up a bit more.', isMe: false, createdAt: ago(26 * 60) },
      { id: '3', text: 'Great form on those squats.', isMe: false, createdAt: ago(26 * 60) },
    ],
  },
  {
    id: '3',
    name: 'User 21',
    avatar: null,
    unread: 0,
    messages: [
      { id: '1', text: 'Thanks for the spot!', isMe: false, createdAt: ago(2 * 24 * 60) },
      { id: '2', text: 'Anytime!', isMe: true, createdAt: ago(2 * 24 * 60) },
    ],
  },
]
