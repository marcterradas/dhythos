import type { Friend, Goal, User } from 'shared/types'
import { ymd } from 'shared/domain/dates'

// ponytail: relative dates, so goals stay recent as time passes
function setDay(n: number) {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - n)
  return ymd(d)
}

// `stats` are counted by the adapter.
export const currentUser: Omit<User, 'stats'> = {
  id: 'u_marc',
  name: 'Marc Terradas',
  username: 'marc_fitness',
  avatar: null,
  bio: 'Calisthenics + climbing. Building habits, not streaks.',
  location: 'Barcelona',
  joinedAt: '2024-08-12',
  birthDate: '1994-03-22',
  sex: 'male',
  heightCm: 178,
  weightKg: 74.5,
  primarySport: 'strength',
}

export const goals: Goal[] = [
  { id: 'g1', type: 'weekly', target: 4, startDate: setDay(90) },
  { id: 'g2', type: 'load', target: 110, exercise: 'Bench Press', startDate: setDay(30) },
  { id: 'g3', type: 'load', target: 140, exercise: 'Back Squat', startDate: setDay(60) },
]

export const friends: Friend[] = [
  { id: 'u1', name: 'User 1', username: 'user1', avatar: null, sport: 'Running' },
  {
    id: 'u2',
    name: 'User 2',
    username: 'user2',
    avatar: null,
    sport: 'Strength',
  },
  { id: 'u3', name: 'User 3', username: 'user3', avatar: null, sport: 'Yoga' },
  { id: 'u4', name: 'User 4', username: 'user4', avatar: null, sport: 'Cycling' },
  {
    id: 'u5',
    name: 'User 5',
    username: 'user5',
    avatar: null,
    sport: 'Cycling',
  },
  {
    id: 'u6',
    name: 'User 6',
    username: 'user6',
    avatar: null,
    sport: 'Strength',
  },
  {
    id: 'u7',
    name: 'User 7',
    username: 'user7',
    avatar: null,
    sport: 'Swimming',
  },
  {
    id: 'u8',
    name: 'User 8',
    username: 'user8',
    avatar: null,
    sport: 'Yoga',
  },
]
