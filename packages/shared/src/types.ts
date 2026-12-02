// Shared data shapes: what the API returns and the app renders. Type-only, no runtime code.
// Import with: import type { User } from 'shared/types'
// ponytail: hand-written from the mock fixtures (app/src/api/mock/data). Once the Supabase schema
// exists, derive row types from `supabase gen types typescript` and keep only view shapes here.

/** 'YYYY-MM-DD', local day. See domain/dates. */
export type Ymd = string

export type SportId = 'strength' | 'running' | 'cycling' | 'yoga' | 'swimming' | 'cardio'
export type MoodId = 'energized' | 'focused' | 'tired' | 'happy' | 'sore' | 'proud'
export type WeekdayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'
export type Sex = 'female' | 'male' | 'other' | 'unset'

// --- People ---

/** The slice of a person every list shows (feed, boards, comments). */
export interface UserRef {
  id?: string
  name: string
  username: string
  avatar: string
}

export interface BestSet {
  exercise: string
  weightKg: number
  reps: number
  date: Ymd
}

export interface Goal {
  id: string
  label: string
  /** 0..1 */
  progress: number
}

/** Full profile (api.me.get). */
export interface User extends UserRef {
  id: string
  bio?: string
  location?: string
  joinedAt: Ymd
  birthDate?: Ymd
  sex?: Sex
  heightCm?: number
  weightKg?: number
  primarySport?: SportId
  stats: {
    workouts: number
    followers: number
    following: number
    streakDays: number
    weeklyGoal: number
    weeklyDone: number
    minutesThisWeek: number
  }
  bestSets: BestSet[]
  goals: Goal[]
}

export interface LeaderboardRow extends UserRef {
  id: string
  /** Strength rank score, see domain/ranking. */
  dots: number
  workouts: number
  points: number
  streak: number
  /** Position change since last period. */
  delta: number
  me?: boolean
  rank?: number
}

// --- Training ---

export interface JournalEntry {
  id: string
  date: Ymd
  sport: SportId
  title: string
  durationMin?: number
  distanceKm?: number
  volumeKg?: number
  mood?: MoodId
  /** Perceived effort 1..10 */
  rpe?: number
  notes?: string
}

/** Catalog exercise (api.exercises.list). */
export interface Exercise {
  id: string
  name: string
  muscle: string
  equipment: string
  bodyPart: string
  secondary: string[]
  /** require() result on native/web bundles, URL once served by the backend. */
  image: number | string
  source: string
  steps: string[]
}

/** One line of a workout: "Bench Press 4 × 6-8". */
export interface WorkoutExercise {
  id?: string
  name: string
  sets: number
  /** Free text: '8-10', '5 min', '—'. */
  reps: string
}

export interface Workout {
  id: string
  title: string
  sport: SportId
  durationMin: number
  exercises: WorkoutExercise[]
}

export interface SavedWorkout extends Workout {
  savedAt: string
  from: Pick<UserRef, 'name' | 'username'>
}

/** api.plans.week(): null = rest day. */
export type WeeklyPlan = Record<WeekdayId, Workout | null>

// --- Social ---

export interface Comment {
  user: string
  avatar: string
  text: string
}

export interface Post {
  id: string
  type: 'workout' | 'post'
  user: UserRef
  when: string
  sport?: SportId
  title: string
  text: string
  media?: { type: 'image' | 'video'; url: string }[]
  kudos: number
  kudoed: boolean
  comments: Comment[]
  // ponytail: workout extras (stats, splits, hr, badge) left loose until the schema settles
  [extra: string]: unknown
}

export interface StoryItem {
  id: string
  image: string
  caption: string
  when: string
  likes: number
  liked: boolean
}

export interface Story {
  id: string
  user: UserRef
  seen: boolean
  items: StoryItem[]
}

export interface Notification {
  id: number
  type: 'like' | 'comment' | 'follow' | 'achievement' | 'message'
  user: string | null
  avatar: string | null
  action: string
  content: string | null
  time: string
  read: boolean
}

export interface Message {
  id: number
  text: string
  isMe: boolean
  time: string
}

export interface Conversation {
  id: number
  name: string
  avatar: string
  unread: number
  online: boolean
  messages: Message[]
}
