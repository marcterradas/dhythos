// What the use cases need from the outside world. Plain CRUD, no rules: a repo stores and reads, the use case decides.
// Every repo works on the signed-in user's data (Supabase: Row Level Security; memory: the one demo user).
// `update` throws when the row doesn't exist or isn't mine; `remove` is silent.
import type {
  BoardEntry,
  Comment,
  Competitor,
  Conversation,
  Exercise,
  FollowState,
  Friend,
  Goal,
  JournalEntry,
  Message,
  Notification,
  Person,
  Photo,
  Plan,
  Post,
  PostInput,
  PublicRoutine,
  Routine,
  Session,
  SessionStatus,
  User,
  UserRef,
  VideoFile,
  Workout,
} from 'shared/types'

/** The account of this device. Failures throw `{ errors: { form: AuthErrorCode } }`. */
export interface AuthGateway {
  status(): SessionStatus
  /** Called on every status change. Returns the unsubscribe function. */
  subscribe(listener: () => void): () => void
  signIn(email: string, password: string): Promise<void>
  /** `confirm`: no session yet, the person has to open the link in the email first. */
  signUp(name: string, email: string, password: string): Promise<{ confirm: boolean }>
  signOut(): Promise<void>
  sendReset(email: string): Promise<void>
  setPassword(password: string): Promise<void>
}

/** The workout in progress. Lives on the device (gyms have bad signal), so it is synchronous and never a table. */
export interface DraftStore {
  get(): Session | null
  set(session: Session | null): void
}

export interface JournalRepo {
  list(): Promise<JournalEntry[]>
  get(id: string): Promise<JournalEntry | null>
  /** With an id already stored, returns the stored entry: saving the same workout twice can't duplicate it. */
  insert(entry: Omit<JournalEntry, 'id'> & { id?: string }): Promise<JournalEntry>
  update(id: string, patch: Partial<JournalEntry>): Promise<JournalEntry>
  /** Its video file goes too. */
  remove(id: string): Promise<void>
  /** Saves the file and links it, or removes it (null). The previous file is deleted. */
  setVideo(id: string, video: VideoFile | null): Promise<JournalEntry>
  /** Address that plays for an hour, null when the file is gone. */
  videoUrl(path: string): Promise<string | null>
}

export interface GoalRepo {
  list(): Promise<Goal[]>
  insert(goal: Omit<Goal, 'id'>): Promise<Goal>
  /** Replaces the whole goal, so fields of a previous type never linger. */
  replace(goal: Goal): Promise<Goal>
  remove(id: string): Promise<void>
}

export type StoredRoutine = Omit<Routine, 'lastUsed'>
export interface RoutineRepo {
  list(): Promise<StoredRoutine[]>
  get(id: string): Promise<StoredRoutine | null>
  insert(routine: Omit<StoredRoutine, 'id'>): Promise<StoredRoutine>
  update(id: string, patch: Partial<StoredRoutine>): Promise<StoredRoutine>
  remove(id: string): Promise<void>
}

export interface PlanRepo {
  get(): Promise<Plan>
  save(plan: Plan): Promise<Plan>
}

export type StoredPublicRoutine = Omit<PublicRoutine, 'savedAs'>
export interface PublicRoutineRepo {
  list(): Promise<StoredPublicRoutine[]>
  get(id: string): Promise<StoredPublicRoutine | null>
  byUser(username: string): Promise<Workout[]>
  /** Stores my rating (replacing the previous one) and returns the new average. */
  rate(id: string, stars: number): Promise<StoredPublicRoutine>
}

export interface ExerciseRepo {
  /** The catalogue, with `favorite` set for me. */
  list(): Promise<Exercise[]>
  setFavorite(id: string, on: boolean): Promise<void>
}

export interface PeopleRepo {
  me(): Promise<User>
  updateMe(patch: Partial<User>): Promise<User>
  setAvatar(photo: Photo | null): Promise<User>
  find(username: string): Promise<Person | null>
  /** People I don't follow yet. */
  suggestions(): Promise<Friend[]>
  follows(): Promise<{ followers: UserRef[]; following: UserRef[] }>
  setFollow(userId: string, on: boolean): Promise<FollowState>
  /** on = accept their request, off = decline it or remove the follower. */
  setFollower(userId: string, on: boolean): Promise<void>
}

export interface PostRepo {
  // Lists are the newest `limit`.
  /** Mine and those of the people I follow. */
  feed(limit: number): Promise<Post[]>
  /** Of every public profile. */
  latest(limit: number): Promise<Post[]>
  byUser(username: string, limit: number): Promise<Post[]>
  get(id: string): Promise<Post | null>
  insert(post: PostInput): Promise<Post>
  remove(id: string): Promise<void>
  setKudos(id: string, on: boolean): Promise<void>
  addComment(id: string, text: string): Promise<Comment>
  /** Mine, or any on my post. */
  removeComment(commentId: string): Promise<void>
  report(id: string): Promise<void>
}

export interface RankedsRepo {
  competitor(): Promise<Competitor | null>
  /** Other athletes' public marks: weight category only, never a bodyweight. */
  board(): Promise<BoardEntry[]>
}

export interface NotificationRepo {
  list(): Promise<Notification[]>
  hasUnread(): Promise<boolean>
  markRead(id: string): Promise<void>
  markAllRead(): Promise<void>
}

export interface ConversationRepo {
  list(): Promise<Conversation[]>
  markRead(id: string): Promise<void>
  send(id: string, text: string): Promise<Message>
}

export interface Ports {
  auth: AuthGateway
  draft: DraftStore
  journal: JournalRepo
  goals: GoalRepo
  routines: RoutineRepo
  plan: PlanRepo
  publicRoutines: PublicRoutineRepo
  exercises: ExerciseRepo
  people: PeopleRepo
  posts: PostRepo
  rankeds: RankedsRepo
  notifications: NotificationRepo
  conversations: ConversationRepo
}
