// The API port as a type: whatever backs it (app/src/api: use cases + adapters)
// must implement ApiContract, so `tsc` fails if a function goes missing or returns the wrong shape.
// Import with: import type { ApiContract } from 'shared/api'
import type {
  AuthForm,
  Comment,
  Conversation,
  Exercise,
  FollowState,
  Friend,
  Goal,
  GoalInput,
  JournalEntry,
  Message,
  Notification,
  Person,
  Photo,
  Post,
  PostInput,
  Routine,
  RoutineInput,
  Plan,
  PlanScope,
  Ymd,
  Session,
  SessionStatus,
  StartFrom,
  User,
  UserRef,
  VideoFile,
  Workout,
  PublicRoutine,
  BoardEntry,
  Competitor,
  Mark,
} from 'shared/types'

export interface ApiContract {
  // Account. Each action is re-validated with domain/authRules; throws { errors } (fields, or `form`: AuthErrorCode).
  sessionStatus(): SessionStatus
  /** Calls `listener` when the status changes; returns the unsubscribe function. */
  onSession(listener: () => void): () => void
  signIn(form: Pick<AuthForm, 'email' | 'password'>): Promise<void>
  /** `confirm`: the account works once the link in the email is opened. */
  signUp(form: AuthForm): Promise<{ confirm: boolean }>
  signOut(): Promise<void>
  /** Never says whether the account exists. */
  requestPasswordReset(form: Pick<AuthForm, 'email'>): Promise<void>
  changePassword(form: Pick<AuthForm, 'password' | 'confirm'>): Promise<void>
  // Me
  getMe(): Promise<User>
  /** Re-validated with domain/profile validateProfile; throws { errors }, also `username: 'taken'`. */
  updateMe(patch: Partial<User>): Promise<User>
  /** My profile photo; null removes it. */
  setAvatar(photo: Photo | null): Promise<User>
  // Users
  getUser(handle: string): Promise<Person | null>
  getUserWorkouts(handle: string): Promise<Workout[]>
  /** Their newest `limit` posts. */
  getUserPosts(handle: string, limit: number): Promise<Post[]>
  /** Athletes I don't follow yet. */
  getSuggestions(): Promise<Friend[]>
  /** The people who follow me and the people I follow. */
  getFollows(): Promise<{ followers: UserRef[]; following: UserRef[] }>
  /** Idempotent: following twice is one follow. On a private profile it is a request until they accept. */
  setFollow(userId: string, on: boolean): Promise<FollowState>
  /** Accept a request (on), or decline it / remove a follower (off). */
  setFollower(userId: string, on: boolean): Promise<void>
  // Journal
  getJournal(): Promise<JournalEntry[]>
  createJournalEntry(entry: Omit<JournalEntry, 'id'>): Promise<JournalEntry>
  getJournalEntry(id: string): Promise<JournalEntry | null>
  /**
   * The owner's edit of a finished session: title, notes, feeling, and optionally its logged sets
   * (re-validated with domain/session editLoggedSets; volume is recomputed).
   */
  updateJournalEntry(
    id: string,
    patch: Pick<JournalEntry, 'title' | 'notes' | 'satisfaction'> & Partial<Pick<JournalEntry, 'exercises'>>,
  ): Promise<JournalEntry>
  deleteJournalEntry(id: string): Promise<void>
  /**
   * Attach (replacing any other) or remove (null) the video of an entry. Only entries with video count for Rankeds.
   * Validated with domain/video validateVideo. Removing it also takes it out of the posts that show it.
   */
  setEntryVideo(id: string, video: VideoFile | null): Promise<JournalEntry>
  /** Address to play JournalEntry.video, for an hour. null = the file is gone. */
  getVideoUrl(path: string): Promise<string | null>
  // Goals (progress is derived from the Journal by domain/goals, never stored)
  getGoals(): Promise<Goal[]>
  /**
   * Create (no id) or edit. One weekly goal, one load goal per exercise: saving another replaces it.
   * Re-validated with domain/goals validateGoal; throws { errors } when invalid.
   */
  saveGoal(goal: GoalInput & { id?: string }): Promise<Goal>
  deleteGoal(id: string): Promise<void>
  // Active workout (one at a time). start never overwrites: it returns the running one if any.
  getActiveWorkout(): Promise<Session | null>
  /** `untitled`: translated name for a workout whose source has no title. */
  startWorkout(from: StartFrom, untitled: string): Promise<Session>
  saveActiveWorkout(session: Session): Promise<Session>
  discardActiveWorkout(): Promise<void>
  /** Idempotent: finishing the same session twice returns the same entry. Throws if nothing was completed. */
  finishWorkout(feedback: { satisfaction: number | null; reflection: string; untitled: string }): Promise<JournalEntry>
  // Routines (templates)
  getRoutines(): Promise<Routine[]>
  getRoutine(id: string): Promise<Routine | null>
  /** Create (no id) or update. Re-validated with domain/plan validateRoutine; throws { errors } when invalid. */
  saveRoutine(routine: RoutineInput): Promise<Routine>
  /** Copy with a fresh id and a unique "(copy)" name. */
  duplicateRoutine(id: string): Promise<Routine>
  /** Removes it from future plan days. Past workouts are never touched. */
  deleteRoutine(id: string): Promise<void>
  // Weekly plan
  getPlan(): Promise<Plan>
  /** Set the routines planned on `date` ([] = rest), for that date only or the whole series from it. */
  setPlannedRoutines(date: Ymd, routineIds: string[], scope: PlanScope): Promise<Plan>
  /** A missed planned routine: move it from a past date to today or later, or skip it (to = null). */
  reschedulePlanned(routineId: string, from: Ymd, to: Ymd | null): Promise<Plan>
  // Posts. Lists return the newest `limit`: "show more" asks again with a bigger one (domain/posts POSTS_PAGE).
  /** Mine and those of the people I follow. */
  getFeed(limit: number): Promise<Post[]>
  /** Of every public profile. */
  getLatestPosts(limit: number): Promise<Post[]>
  getPost(id: string): Promise<Post | null>
  /** Validated with domain/posts validatePost; throws { errors } when invalid. */
  createPost(post: PostInput): Promise<Post>
  /** Only mine. Its likes and comments go with it. */
  deletePost(id: string): Promise<void>
  /** Like / unlike. Idempotent: one kudos per person. */
  setKudos(postId: string, on: boolean): Promise<void>
  addComment(postId: string, text: string): Promise<Comment>
  /** One of mine, or any on my post. */
  deleteComment(commentId: string): Promise<void>
  /** Report a post's video as fake. Idempotent. */
  reportVideo(postId: string): Promise<{ id: string; reported: true }>
  // Exercise catalog
  getExercises(): Promise<Exercise[]>
  toggleFavoriteExercise(id: string): Promise<{ id: string; favorite: boolean }>
  /** Rankeds: my competition data (null = not competing) and the marks derived from my Journal (entries with video only). */
  getRankeds(): Promise<{ competitor: Competitor | null; marks: Mark[] }>
  /** Every public result (all events). ponytail: small demo universe, filtered client-side by domain/rankeds leaderboard(). */
  getBoardEntries(): Promise<BoardEntry[]>
  getPublicRoutines(): Promise<PublicRoutine[]>
  getPublicRoutine(id: string): Promise<PublicRoutine | null>
  /** Clone into my routines (fresh ids, attribution, sourceId). Saving again makes another copy on purpose. */
  saveToJournal(publicId: string): Promise<Routine>
  /** 1–5 stars; rating again replaces my previous rating. */
  rateRoutine(publicId: string, stars: number): Promise<PublicRoutine>
  // Notifications
  getNotifications(): Promise<Notification[]>
  hasUnreadNotifications(): Promise<boolean>
  markNotificationRead(id: string): Promise<void>
  markAllNotificationsRead(): Promise<void>
  // Messages
  getConversations(): Promise<Conversation[]>
  markConversationRead(id: string): Promise<void>
  sendMessage(conversationId: string, text: string): Promise<Message>
}
