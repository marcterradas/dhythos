import type { Friend, Goal, User } from 'shared/types'
import { ymd } from 'shared/domain/dates'

// ponytail: mock lifts stay inside the 90-day scoring window as time passes
function setDay(n: number) {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - n)
  return ymd(d)
}

export const currentUser: User = {
  id: 'u_marc',
  name: 'Marc Terradas',
  username: 'marc_fitness',
  avatar: 'https://i.pravatar.cc/300?u=marc',
  bio: 'Calisthenics + climbing. Building habits, not streaks.',
  location: 'Barcelona',
  joinedAt: '2024-08-12',
  birthDate: '1994-03-22',
  sex: 'male',
  heightCm: 178,
  weightKg: 74.5,
  primarySport: 'strength',
  stats: {
    workouts: 142,
    followers: 384,
    following: 211,
    streakDays: 18,
    weeklyGoal: 5,
    weeklyDone: 4,
    minutesThisWeek: 312,
  },
  // ponytail: top set per exercise, the only thing the rank formula reads
  bestSets: [
    { exercise: 'Bench Press', weightKg: 100, reps: 5, date: setDay(1) },
    { exercise: 'Overhead Press', weightKg: 60, reps: 5, date: setDay(1) },
    { exercise: 'Pull Ups', weightKg: 20, reps: 5, date: setDay(3) },
    { exercise: 'Barbell Row', weightKg: 85, reps: 8, date: setDay(3) },
    { exercise: 'Squat', weightKg: 120, reps: 5, date: setDay(6) },
    { exercise: 'Deadlift', weightKg: 150, reps: 3, date: setDay(6) },
    { exercise: 'Dips', weightKg: 15, reps: 8, date: setDay(9) },
    { exercise: 'Romanian Deadlift', weightKg: 110, reps: 8, date: setDay(13) },
  ],
}

export const goals: Goal[] = [
  { id: 'g1', type: 'reps', target: 10, exercise: 'Pull Ups', dueDate: null, startDate: setDay(60), status: 'active' },
  {
    id: 'g2',
    type: 'time',
    target: 22 * 60,
    sport: 'running',
    distanceKm: 5,
    dueDate: null,
    startDate: setDay(120),
    status: 'active',
  },
  { id: 'g3', type: 'weekly', target: 4, dueDate: null, startDate: setDay(90), status: 'active' },
  {
    id: 'g4',
    type: 'load',
    target: 110,
    exercise: 'Bench Press',
    dueDate: null,
    startDate: setDay(30),
    status: 'active',
  },
  {
    id: 'g5',
    type: 'custom',
    target: null,
    label: 'Hold a 30 s front lever',
    dueDate: null,
    startDate: setDay(200),
    status: 'paused',
  },
]

export const friends: Friend[] = [
  { id: 'u1', name: 'Ava Smith', username: 'ava_fit', avatar: 'https://i.pravatar.cc/150?u=ava', sport: 'Running' },
  {
    id: 'u2',
    name: 'Liam Turner',
    username: 'liam_lifts',
    avatar: 'https://i.pravatar.cc/150?u=liam',
    sport: 'Strength',
  },
  { id: 'u3', name: 'Maya Lee', username: 'maya_moves', avatar: 'https://i.pravatar.cc/150?u=maya', sport: 'Yoga' },
  { id: 'u4', name: 'Noah Reed', username: 'noah_runs', avatar: 'https://i.pravatar.cc/150?u=noah', sport: 'Cycling' },
  {
    id: 'u5',
    name: 'Isabella Cruz',
    username: 'isabella_cycle',
    avatar: 'https://i.pravatar.cc/150?u=isabella',
    sport: 'Cycling',
  },
  {
    id: 'u6',
    name: 'Lucas Kim',
    username: 'lucas_lifts',
    avatar: 'https://i.pravatar.cc/150?u=lucas',
    sport: 'Strength',
  },
  {
    id: 'u7',
    name: 'Charlotte Young',
    username: 'charlotte_y',
    avatar: 'https://i.pravatar.cc/150?u=charlotte',
    sport: 'Swimming',
  },
  {
    id: 'u8',
    name: 'Benjamin Hall',
    username: 'benji_balance',
    avatar: 'https://i.pravatar.cc/150?u=benjamin',
    sport: 'Yoga',
  },
]
