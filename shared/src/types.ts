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

export interface GlobalBoard {
  totalAthletes: number
  top: LeaderboardRow[]
  me: LeaderboardRow
}

/** Suggested athlete (api.users.suggestions). */
export interface Friend extends UserRef {
  id: string
  /** Display label, e.g. 'Running'. */
  sport: string
  dots: number
}

/** Everything known about a person, merged from every slice (api.users.get). */
export type Person = UserRef & Partial<Omit<User, keyof UserRef>> & Partial<Omit<LeaderboardRow, keyof UserRef>> & {
  bodyweightKg?: number
  followed?: boolean
  sport?: string
}

// --- Reviews ---

export type Verdict = 'valid' | 'invalid'

/** A Diamond+ lift waiting on community review (api.reviews.queue). */
export interface ReviewSubmission {
  id: string
  athlete: UserRef & { id: string; dots: number; bodyweightKg: number; followed: boolean }
  exercise: string
  weightKg: number
  reps: number
  pattern: 'push' | 'pull' | 'legs'
  submittedAgo: string
  videoSeconds: number
  votes: { valid: number; invalid: number; needed: number }
  /** Added by the API: the current user's vote. */
  myVote?: Verdict | null
}

export interface ReviewerStats {
  reviewed: number
  approved: number
  denied: number
  /** 0..1 */
  agreementRate: number
  rank: number
  totalReviewers: number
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
  /** Private reflection, owner-only. */
  notes?: string
  // Set when the entry comes from a tracked workout (brief §6.3, §6.7). Manual entries leave them out.
  source?: 'live' | 'manual'
  templateId?: string | null
  /** epoch ms */
  startedAt?: number
  endedAt?: number
  /** Completed sets only. */
  exercises?: SessionExercise[]
  /** 1 Very poor … 5 Excellent; null = skipped. */
  satisfaction?: number | null
}

// --- Active workout (brief §6.3–6.5) ---

/** How an exercise is measured; decides the set columns (domain/session MODES). */
export type MeasureMode = 'loaded' | 'weighted_bw' | 'bodyweight' | 'assisted' | 'timed' | 'distance'
export type SetField = 'externalLoadKg' | 'assistanceKg' | 'reps' | 'rpe' | 'durationSec' | 'distanceM'
/** Canonical units (kg, s, m). Draft cells may hold the raw typed string; null = not entered (≠ 0). */
export type SetValue = number | string | null

export type SessionSet = Record<SetField, SetValue> & {
  id: string
  type: 'warmup' | 'working' | 'drop'
  /** Planned target from the template, e.g. '8-10'. */
  target: string | null
  completed: boolean
  completedAt: number | null
  note: string
}

export interface SessionExercise {
  id: string
  name: string
  mode: MeasureMode
  note: string
  restSec: number
  /** Last comparable completed sets, by set index (read-only "Previous" column). */
  previous: Partial<Record<SetField, number | null>>[]
  sets: SessionSet[]
}

/** The one workout in progress (draft), saved after every edit. */
export interface Session {
  id: string
  title: string
  sport: SportId
  date: Ymd
  templateId: string | null
  /** epoch ms */
  startedAt: number
  exercises: SessionExercise[]
  /** Rest timer: running = endsAt set; paused = leftMs set. */
  rest: { endsAt: number | null; leftMs: number | null } | null
}

/** What a new workout starts from (Start Workout sheet, brief §6.2). */
export type StartFrom =
  | { kind: 'empty' }
  | { kind: 'plan'; day: WeekdayId }
  | { kind: 'saved'; id: string }
  | { kind: 'repeat'; id: string }

/** Catalog exercise (api.exercises.list). */
export interface Exercise {
  id: string
  name: string
  muscle: string
  equipment: string
  bodyPart: string
  secondary: string[]
  /** require() result on native/web bundles, URL once served by the backend. None for custom exercises. */
  image?: number | string
  source: string
  steps: string[]
  sport: SportId
  /** Decides the set columns when added to a workout. */
  mode: MeasureMode
  /** Other names it is searched by ('RDL', 'OHP'). */
  synonyms: string[]
  /** Created by the user (brief §6.6). */
  custom?: boolean
  /** Per user, set by the API. */
  favorite?: boolean
}

/** New custom exercise (api.createExercise). */
export interface CustomExerciseInput {
  name: string
  sport: SportId
  mode: MeasureMode
  muscle: string
  equipment: string
}

/** One line of a workout: "Bench Press 4 × 6-8". */
export interface WorkoutExercise {
  id?: string
  name: string
  sets: number
  /** Free text: '8-10', '5 min', '—'. */
  reps: string
  /** Defaults to a guess from the name (domain/session modeFor). */
  mode?: MeasureMode
}

export interface Workout {
  id: string
  title: string
  sport: SportId
  durationMin: number
  exercises: WorkoutExercise[]
}

/** api.getTodayWorkout(): today's day of the weekly plan. */
export interface TodayWorkout extends Workout {
  day: WeekdayId
}

/** Catalog program (api.exercises.plans). */
export interface WorkoutPlan {
  id: string
  title: string
  sport: SportId
  durationMin: number
  level: string
}

/** One trend line (api.journal.progress). */
export interface ExerciseProgress {
  id: string
  name: string
  unit: 'kg' | 'reps'
  points: { date: Ymd; value: number }[]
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

/** The only post format: a shared activity (Strava-style). */
export interface Post {
  id: string
  user: UserRef
  when: string
  sport?: SportId
  title: string
  text: string
  media?: { type: 'image' | 'video'; url: string; thumb?: string }[]
  kudos: number
  kudoed: boolean
  comments: Comment[]
  // ponytail: workout extras (stats, splits, hr, badge) left loose until the schema settles
  [extra: string]: unknown
}

export interface Challenge {
  id: string
  title: string
  members: number
  daysLeft: number
  /** 0..1 */
  progress: number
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
  /** number in fixtures, string when created by the mock. */
  id: number | string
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
