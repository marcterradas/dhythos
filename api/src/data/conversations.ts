import type { Conversation } from 'shared/types'
export const conversations: Conversation[] = [
  {
    id: 1,
    name: 'User 19',
    avatar: null,
    unread: 2,
    messages: [
      { id: 1, text: 'Hey User 19, are we still on for leg day?', isMe: true, time: '10:00' },
      { id: 2, text: 'Absolutely! I am ready to crush it.', isMe: false, time: '10:05' },
      { id: 3, text: 'See you at the gym tomorrow!', isMe: false, time: '10:06' },
    ],
  },
  {
    id: 2,
    name: 'User 20',
    avatar: null,
    unread: 0,
    messages: [
      { id: 1, text: 'Check out my latest video, how is my form?', isMe: true, time: 'Yesterday' },
      { id: 2, text: 'Looking solid. Keep your chest up a bit more.', isMe: false, time: 'Yesterday' },
      { id: 3, text: 'Great form on those squats.', isMe: false, time: 'Yesterday' },
    ],
  },
  {
    id: 3,
    name: 'User 21',
    avatar: null,
    unread: 0,
    messages: [
      { id: 1, text: 'Thanks for the spot!', isMe: false, time: '2d' },
      { id: 2, text: 'Anytime!', isMe: true, time: '2d' },
    ],
  },
]
