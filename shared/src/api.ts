// The API port as a type: whatever backs it (the `api` package on fixtures now, Supabase next)
// must implement ApiContract, so `tsc` fails if a function goes missing or returns the wrong shape.
// Import with: import type { ApiContract } from 'shared/api'
import type {
  Challenge, Conversation, CustomExerciseInput, Exercise, ExerciseProgress, Friend, JournalEntry,
  Message, Notification, Person, Post, ReviewerStats, ReviewSubmission, Routine, RoutineInput, Plan, PlanScope, Ymd,
  Session, StartFrom, User, Verdict, Workout, PublicRoutine, BoardEntry, Competitor, Mark, MarkAction, MarkSubmission,
} from 'shared/types'

export interface ApiContract {
  // Me
  getMe(): Promise<User>
  updateMe(patch: Partial<User>): Promise<User>
  // Users
  getUser(handle: string): Promise<Person | null>
  getUserWorkouts(handle: string): Promise<Workout[]>
  getUserPosts(handle: string): Promise<Post[]>
  getSuggestions(): Promise<Friend[]>
  // Journal
  getJournal(): Promise<JournalEntry[]>
  createJournalEntry(entry: Omit<JournalEntry, 'id'>): Promise<JournalEntry>
  getJournalEntry(id: string): Promise<JournalEntry | null>
  /** Only the owner's notes on a finished session; logged sets stay immutable here. */
  updateJournalEntry(id: string, patch: Pick<JournalEntry, 'title' | 'notes' | 'satisfaction'>): Promise<JournalEntry>
  deleteJournalEntry(id: string): Promise<void>
  getProgress(): Promise<ExerciseProgress[]>
  // Active workout (one at a time). start never overwrites: it returns the running one if any.
  getActiveWorkout(): Promise<Session | null>
  startWorkout(from: StartFrom): Promise<Session>
  saveActiveWorkout(session: Session): Promise<Session>
  discardActiveWorkout(): Promise<void>
  /** Idempotent: finishing the same session twice returns the same entry. Throws if nothing was completed. */
  finishWorkout(feedback: { satisfaction: number | null; reflection: string }): Promise<JournalEntry>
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
  // Feed
  getFeed(): Promise<Post[]>
  getPost(id: string): Promise<Post | null>
  getChallenges(): Promise<Challenge[]>
  getQuote(): Promise<string>
  // Leaderboard
  // Reviews
  getReviewQueue(): Promise<ReviewSubmission[]>
  getReviewerStats(): Promise<ReviewerStats>
  voteReview(id: string, verdict: Verdict): Promise<{ id: string; myVote: Verdict | null }>
  // Exercise catalog
  getExercises(): Promise<Exercise[]>
  createExercise(input: CustomExerciseInput): Promise<Exercise>
  toggleFavoriteExercise(id: string): Promise<{ id: string; favorite: boolean }>
  /** Rankeds: my opt-in competition data (null = not competing) and every mark I submitted. */
  getRankeds(): Promise<{ competitor: Competitor | null; marks: Mark[] }>
  /** Every public official result (all events). ponytail: small demo universe, filtered client-side by domain/rankeds leaderboard(). */
  getBoardEntries(): Promise<BoardEntry[]>
  /** Opt-in submission of a Journal result (§7.7). Rejects with { errors } on invalid input or a duplicate. */
  submitMark(input: MarkSubmission): Promise<Mark>
  /** Owner: attach / appeal / withdraw. Demo admin (labelled, prototype only): approve / reject (reason) / dispute / pass / flag. */
  actOnMark(id: string, action: MarkAction, reason?: string | null): Promise<Mark>
  getPublicRoutines(): Promise<PublicRoutine[]>
  getPublicRoutine(id: string): Promise<PublicRoutine | null>
  /** Clone into my routines (fresh ids, attribution, sourceId). Saving again makes another copy on purpose. */
  saveToJournal(publicId: string): Promise<Routine>
  /** 1–5 stars; rating again replaces my previous rating. */
  rateRoutine(publicId: string, stars: number): Promise<PublicRoutine>
  // Notifications
  getNotifications(): Promise<Notification[]>
  markNotificationRead(id: number): Promise<void>
  markAllNotificationsRead(): Promise<void>
  // Messages
  getConversations(): Promise<Conversation[]>
  markConversationRead(id: number): Promise<void>
  sendMessage(conversationId: number, text: string): Promise<Message>
}
