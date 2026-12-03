// The API port as a type: whatever backs it (the `api` package on fixtures now, Supabase next)
// must implement ApiContract, so `tsc` fails if a function goes missing or returns the wrong shape.
// Import with: import type { ApiContract } from 'shared/api'
import type {
  Challenge, Conversation, CustomExerciseInput, Exercise, ExerciseProgress, Friend, GlobalBoard, JournalEntry,
  LeaderboardRow, Message, Notification, Person, Post, ReviewerStats, ReviewSubmission, SavedWorkout,
  Session, StartFrom, TodayWorkout, User, Verdict, WeekdayId, WeeklyPlan, Workout, WorkoutPlan,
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
  // Saved workouts
  getSaved(): Promise<SavedWorkout[]>
  saveWorkout(workout: Omit<SavedWorkout, 'id' | 'savedAt'>): Promise<SavedWorkout>
  removeSaved(id: string): Promise<void>
  // Weekly plan
  /** null = rest day. */
  getTodayWorkout(): Promise<TodayWorkout | null>
  getWeekPlan(): Promise<WeeklyPlan>
  setPlanDay(dayId: WeekdayId, workout: Workout | null): Promise<Workout | null>
  // Feed
  getFeed(): Promise<Post[]>
  getPost(id: string): Promise<Post | null>
  getChallenges(): Promise<Challenge[]>
  getQuote(): Promise<string>
  // Leaderboard
  getFriendsBoard(): Promise<LeaderboardRow[]>
  getGlobalBoard(): Promise<GlobalBoard>
  // Reviews
  getReviewQueue(): Promise<ReviewSubmission[]>
  getReviewerStats(): Promise<ReviewerStats>
  voteReview(id: string, verdict: Verdict): Promise<{ id: string; myVote: Verdict | null }>
  // Exercise catalog
  getExercises(): Promise<Exercise[]>
  createExercise(input: CustomExerciseInput): Promise<Exercise>
  toggleFavoriteExercise(id: string): Promise<{ id: string; favorite: boolean }>
  getWorkoutPlans(): Promise<WorkoutPlan[]>
  // Notifications
  getNotifications(): Promise<Notification[]>
  markNotificationRead(id: number): Promise<void>
  markAllNotificationsRead(): Promise<void>
  // Messages
  getConversations(): Promise<Conversation[]>
  markConversationRead(id: number): Promise<void>
  sendMessage(conversationId: number, text: string): Promise<Message>
}
