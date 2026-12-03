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
  /** Cardio recorded with a route: exact elapsed seconds (Rankeds eligibility, §7.8). 'synthetic' = labelled demo data. */
  gps?: 'device' | 'synthetic'
  elapsedSec?: number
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
  | { kind: 'routine'; id: string }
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
  /** Rest timer after each set, seconds (0 = off). Routines only. */
  restSec?: number
}

export interface Workout {
  id: string
  title: string
  sport: SportId
  durationMin: number
  exercises: WorkoutExercise[]
}


/**
 * A routine an athlete published (Explore › Workouts, brief §5.3). Saving it clones it into the user's
 * routines (Routine.sourceId points back here); later changes to this one never overwrite that copy.
 */
export interface PublicRoutine extends Workout {
  creator: Pick<UserRef, 'name' | 'username' | 'avatar'>
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All levels'
  description: string
  equipment: string[]
  daysPerWeek: number | null
  /** Average of 1–5 star ratings (a usefulness rating, not a competition vote). */
  rating: number
  ratings: number
  saves: number
  myRating: number | null
  /** Id of my copy if I saved it (computed by the api). */
  savedAs: string | null
}

/** One trend line (api.journal.progress). */
export interface ExerciseProgress {
  id: string
  name: string
  unit: 'kg' | 'reps'
  points: { date: Ymd; value: number }[]
}

/**
 * A routine (template, brief §6.9): ordered exercises with targets. Never a completed workout:
 * editing it never touches logged sessions (they are snapshots) or a running copy.
 */
export interface Routine extends Workout {
  notes: string
  /** Imported from another athlete / Explore: attribution kept on the personal copy. */
  from: Pick<UserRef, 'name' | 'username'> | null
  createdAt: Ymd
  /** Latest journal entry started from it (computed by the api). */
  lastUsed: Ymd | null
  /** PublicRoutine it was saved from, if any. */
  sourceId: string | null
}

/** api.saveRoutine(): no id = create. */
export type RoutineInput = Omit<Routine, 'id' | 'createdAt' | 'lastUsed'> & { id?: string }

/** Weekly recurrence: `routineId` every `weekday` from `from` until `until` (inclusive, null = open). */
export interface PlanRule {
  id: string
  weekday: WeekdayId
  routineId: string
  from: Ymd
  until: Ymd | null
}

/** One date overriding the rules: exactly these routines that day ([] = rest / skipped). */
export interface PlanException {
  date: Ymd
  routineIds: string[]
}

/** Weekly plan = recurrence definition + exceptions; occurrences are derived (domain/plan), never stored. */
export interface Plan {
  rules: PlanRule[]
  exceptions: PlanException[]
}

/** Editing a planned date: only that date, or that weekday from that date on. */
export type PlanScope = 'date' | 'series'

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

// --- Rankeds (brief §7) ---

/** Competition division of the current proposal; not gender identity or profile data. */
export type Division = 'Male' | 'Female'

/** Validation states (§7.8). Official: approved (video verified), accepted-self, accepted-gps. */
export type MarkStatus =
  | 'draft' | 'pending-video' | 'submitted' | 'under-review' | 'approved' | 'accepted-self'
  | 'rejected' | 'disputed' | 'appeal-pending' | 'gps-check' | 'accepted-gps' | 'flagged' | 'withdrawn'

/** A submitted competition result, always from a logged Journal activity. */
export interface Mark {
  id: string
  /** domain/rankeds EVENTS id. */
  eventId: string
  division: Division
  /** Bodyweight at the date of the mark (strength only), never the latest profile weight. */
  bodyweightKg: number | null
  /** kg (strength) or elapsed seconds (cardio). */
  value: number
  date: Ymd
  status: MarkStatus
  /** Journal entry it came from. */
  sourceId: string | null
  submittedAt: string
  /** Evidence video attached (prototype: simulated, nothing is uploaded). */
  video: boolean
  /** Every transition: who, when, why, under which standards version (§7.8). */
  history: MarkEvent[]
}

export interface MarkEvent {
  status: MarkStatus
  at: string
  actor: string
  reason: string | null
  version: string
}

/** api.submitMark(): the server recomputes the value from the Journal entry; the client never sends it. */
export interface MarkSubmission {
  entryId: string
  eventId: string
  division: Division
  bodyweightKg: number | null
  video: boolean
  consent: boolean
}

export type MarkAction = 'attach' | 'appeal' | 'withdraw' | 'approve' | 'reject' | 'dispute' | 'pass' | 'flag'

/** Opted-in competition data; null = not competing (boards stay browsable). */
export interface Competitor {
  division: Division
  bodyweightKg: number
  /** Voluntary broad region for Territorial boards; never GPS. */
  region: Region | null
}

export interface Region {
  country: string
  city: string | null
}

/** One public official result on a board. No bodyweight: only the category (its lower bound) is public. */
export interface BoardEntry {
  id: string
  athlete: Pick<UserRef, 'id' | 'name' | 'username' | 'avatar'>
  /** I follow them (demo definition of Friends). */
  followed: boolean
  me: boolean
  region: Region | null
  eventId: string
  division: Division
  /** Strength: lower bound (kg) of the bodyweight category; null for cardio. */
  category: number | null
  value: number
  date: Ymd
  status: MarkStatus
}
