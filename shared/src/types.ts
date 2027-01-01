// Shared data shapes: what the API returns and the app renders. Type-only, no runtime code.
// Import with: import type { User } from 'shared/types'
// ponytail: hand-written from the fixtures (app/src/api/adapters/memory/data). Once the Supabase schema
// exists, derive row types from `supabase gen types typescript` and keep only view shapes here.

/** 'YYYY-MM-DD', local day. See domain/dates. */
export type Ymd = string
/** Instant, ISO 8601 in UTC. The UI formats it (ui/format timeAgo / messageTime). */
export type Instant = string

export type SportId = 'strength' | 'running' | 'cycling' | 'yoga' | 'swimming' | 'cardio'
export type MoodId = 'energized' | 'focused' | 'tired' | 'happy' | 'sore' | 'proud'
export type WeekdayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'
export type Sex = 'male' | 'female' | 'unset'

// --- People ---

/** The slice of a person every list shows (feed, boards, comments). */
export interface UserRef {
  id?: string
  name: string
  username: string
  avatar: string | null
}

export type GoalType = 'weekly' | 'load'

/** A personal goal's definition (brief §6.11). Progress is never stored: domain/goals goalProgress() derives it. */
export interface GoalInput {
  type: GoalType
  /** Sessions per week (weekly) or kg (load). */
  target: number
  /** Load goals: the exercise whose chart shows the target. */
  exercise?: string
}

export interface Goal extends GoalInput {
  id: string
  /** Load goals count sets from this day on. */
  startDate: Ymd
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
  /** Counted by the api. Workouts, streak and best sets are derived from the Journal (domain/achievements). */
  stats: { followers: number; following: number }
  /** Posts only for accepted followers. The rest of the profile stays visible. */
  isPrivate?: boolean
  /** Achievement ids shown on the profile, in order (at most PIN_MAX). */
  pinnedAchievements?: string[]
}

/** An athlete in a list of suggestions. */
export type Friend = UserRef & Pick<User, 'id' | 'primarySport' | 'isPrivate'>

/** `requested`: a private profile that hasn't answered yet. */
export type FollowState = 'none' | 'requested' | 'following'

/** Someone's profile as I see it. */
export type Person = UserRef &
  Pick<User, 'id' | 'bio' | 'location' | 'primarySport' | 'pinnedAchievements' | 'stats' | 'isPrivate'> & {
    follow: FollowState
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
  /** Path of the video of the effort (api.getVideoUrl plays it). Only entries with one count for Rankeds. */
  video?: string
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
export type SetField = 'externalLoadKg' | 'assistanceKg' | 'reps' | 'rpe' | 'durationSec' | 'distanceKm'
/** Canonical units (kg, s, km). Draft cells may hold the raw typed string; null = not entered (≠ 0). */
export type SetValue = number | string | null

export type SessionSet = Record<SetField, SetValue> & {
  id: string
  type: 'warmup' | 'working' | 'drop'
  /** Planned target from the template, e.g. '8-10'. */
  target: string | null
  completed: boolean
  /** epoch ms the set started (end of the rest before it); null = unknown. */
  startedAt?: number | null
  /** startedAt was guessed: the set was ticked while the rest timer was still running. */
  startEstimated?: boolean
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
  /** epoch ms the last rest timer was closed (start of the next set). */
  restEndedAt?: number | null
  /** epoch ms of the last saved edit (api-stamped); counts as activity for the idle limit. */
  touchedAt?: number
}

/** What a new workout starts from (Start Workout sheet, brief §6.2). */
export type StartFrom = { kind: 'empty' } | { kind: 'routine'; id: string } | { kind: 'repeat'; id: string }

/** Catalog exercise (api.exercises.list). */
export interface Exercise {
  id: string
  name: string
  muscle: string
  equipment: string
  bodyPart: string
  secondary: string[]
  /** What `<Image source>` takes: a picture bundled in the app, or an address. */
  image?: number | { uri: string }
  source: string
  steps: string[]
  sport: SportId
  /** Decides the set columns when added to a workout. */
  mode: MeasureMode
  /** Other names it is searched by ('RDL', 'OHP'). */
  synonyms: string[]
  /** Per user, set by the API. */
  favorite?: boolean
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
  id: string
  user: UserRef
  text: string
  createdAt: Instant
}

/** The only post format: a shared activity (Strava-style). */
export interface Post {
  id: string
  user: UserRef
  createdAt: Instant
  sport?: SportId
  title: string
  text: string
  media?: { type: 'image' | 'video'; url: string }[]
  kudos: number
  kudoed: boolean
  comments: Comment[]
  /** Added by the API: I reported this post's video as fake. */
  reported?: boolean
  // ponytail: workout extras (stats, splits, hr, badge) left loose until the schema settles
  [extra: string]: unknown
}

/** A photo chosen on this device, already made small (ui/hooks/usePhotoPicker). */
export interface Photo {
  /** Local, to show it before it is uploaded. */
  uri: string
  /** The JPEG itself. */
  base64: string
}

/** A video chosen on this device, already made small (ui/hooks/useVideoPicker). Limits: domain/video. */
export interface VideoFile {
  seconds: number
  /** The MP4 or MOV itself. */
  bytes: Uint8Array
}

/** api.createPost(): a finished activity to share. The composer picks what goes in; private notes never do. */
export interface PostInput extends Pick<Post, 'title' | 'text'> {
  sport: SportId
  /** At most POST_PHOTOS_MAX (domain/posts). */
  photos?: Photo[]
  /** JournalEntry.video of the workout, to show it. The file stays the workout's: removed there, gone here. */
  video?: string
  stats?: { durationMin?: number; distanceKm?: number; volumeKg?: number }
  /** One line per exercise (domain/journal exerciseRow): `reps` may be a range ('5-8') or a time ('60s'). */
  exercises?: { name: string; sets: number; reps: number | string; weightKg?: number | null }[]
}

export interface Notification {
  id: string
  /** `request`: asks to follow me. `accept`: said yes to my request. */
  type: 'like' | 'comment' | 'follow' | 'request' | 'accept' | 'achievement' | 'message'
  /** Who did it. null = the app itself. */
  actor: (UserRef & { id: string }) | null
  postId: string | null
  /** What it is about: a post title, the comment, the achievement. The sentence itself comes from `type`. */
  content: string | null
  createdAt: Instant
  read: boolean
}

export interface Message {
  id: string
  text: string
  isMe: boolean
  createdAt: Instant
}

export interface Conversation {
  id: string
  name: string
  avatar: string | null
  unread: number
  messages: Message[]
}

// --- Rankeds (brief §7) ---

/** Competition division of the current proposal; not gender identity or profile data. */
export type Division = 'Male' | 'Female'

/** Validation states (§7.8). Official: approved (video verified), accepted-self, accepted-gps. */
/** A Journal result that counts for Rankeds (derived, domain/rankeds marksFrom). No submission or review in the MVP. */
export interface Mark {
  /** entryId:eventId */
  id: string
  /** domain/rankeds EVENTS id. */
  eventId: string
  division: Division
  /** Strength only. ponytail: current competitor bodyweight, not the one at the date of the mark. */
  bodyweightKg: number | null
  /** kg (strength) or elapsed seconds (cardio). */
  value: number
  date: Ymd
  /** Journal entry it came from. */
  sourceId: string
}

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
}

// --- Account ---
/** `loading`: not known yet. `recovery`: came from the reset email, has to choose a new password. */
export type SessionStatus = 'loading' | 'out' | 'in' | 'recovery'
export type AuthMode = 'login' | 'signup' | 'forgot' | 'reset'
export interface AuthForm {
  name: string
  email: string
  password: string
  confirm: string
}
/** Why the account service said no. */
export type AuthErrorCode = 'credentials' | 'unconfirmed' | 'address' | 'rate' | 'same' | 'weak' | 'network' | 'unknown'
