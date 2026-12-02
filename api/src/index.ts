// The backend, as plain async functions. The app imports these through app/src/api (typed by
// ApiContract in shared/api.ts) and never sees where the data comes from.
// Now: in-memory fixtures in ./data. Next: replace each body with a Supabase query, same signature.
// ponytail: state lives in module memory — survives navigation, resets on reload.
import type {
  JournalEntry, Message, Post, ReviewerStats, SavedWorkout, Verdict, WeekdayId, Workout,
} from 'shared/types'
import { newId, respond } from './respond'
import { currentUser, friends } from './data/user'
import { exerciseProgress, journalEntries, todayWorkout } from './data/workouts'
import { savedWorkouts } from './data/saved'
import { weeklyTemplates } from './data/templates'
import { challenges, feedPosts, motivationalQuotes, userPosts } from './data/social'
import { friendsBoard, globalBoard, reviewerStats, reviewQueue } from './data/leaderboard'
import { exercises, workoutPlans } from './data/exercises'
import { notifications } from './data/notifications'
import { conversations } from './data/conversations'
import { personOf } from './data/directory'
import { workoutsOf } from './data/publicWorkouts'

const nowTime = () => new Date().toTimeString().slice(0, 5)

// --- Me ---
export const getMe = () => respond(currentUser)
export const updateMe = (patch: Partial<typeof currentUser>) => respond(Object.assign(currentUser, patch))

// --- Users ---
export const getUser = (handle: string) => respond(personOf(handle))
export const getUserWorkouts = (handle: string) => respond(workoutsOf(handle))
// ponytail: fixtures only have posts for me; other athletes' posts come from the feed.
export const getUserPosts = (handle: string): Promise<Post[]> =>
  respond(handle === currentUser.username ? userPosts : feedPosts.filter(p => p.user.username === handle))
export const getSuggestions = () => respond(friends)

// --- Journal ---
export const getJournal = () => respond(journalEntries)
export function createJournalEntry(entry: Omit<JournalEntry, 'id'>) {
  const created = { ...entry, id: newId('j') }
  journalEntries.unshift(created)
  return respond(created)
}
export const getProgress = () => respond(exerciseProgress)

// --- Saved workouts ---
export const getSaved = () => respond(savedWorkouts)
export function saveWorkout(workout: Omit<SavedWorkout, 'id' | 'savedAt'>) {
  const created = { ...workout, id: newId('s'), savedAt: 'Just now' }
  savedWorkouts.unshift(created)
  return respond(created)
}
export function removeSaved(id: string) {
  const i = savedWorkouts.findIndex(w => w.id === id)
  if (i > -1) savedWorkouts.splice(i, 1)
  return respond()
}

// --- Weekly plan ---
export const getTodayWorkout = () => respond(todayWorkout)
export const getWeekPlan = () => respond(weeklyTemplates)
/** Put a workout on a weekday (null = rest). Fresh ids so editing the copy never touches the source. */
export function setPlanDay(dayId: WeekdayId, workout: Workout | null) {
  weeklyTemplates[dayId] = workout && {
    ...workout,
    id: newId(`t_${dayId}`),
    exercises: workout.exercises.map(e => ({ ...e, id: newId('ex') })),
  }
  return respond(weeklyTemplates[dayId])
}

// --- Feed ---
export const getFeed = () => respond(feedPosts)
export const getPost = (id: string) => respond([...feedPosts, ...userPosts].find(p => p.id === id) ?? null)
export const getChallenges = () => respond(challenges)
export const getQuote = () => respond(motivationalQuotes[new Date().getDate() % motivationalQuotes.length])

// --- Leaderboard ---
export const getFriendsBoard = () => respond(friendsBoard)
export const getGlobalBoard = () => respond(globalBoard)

// --- Reviews ---
// Votes are per user, so the queue comes back with `myVote`; the client tallies (domain/reviews).
const votes = new Map<string, Verdict>()
const stats = { ...reviewerStats }

export const getReviewQueue = () => respond(reviewQueue.map(s => ({ ...s, myVote: votes.get(s.id) ?? null })))
export const getReviewerStats = (): Promise<ReviewerStats> => respond(stats)
export function voteReview(id: string, verdict: Verdict) {
  if (!votes.has(id)) {
    votes.set(id, verdict)
    stats.reviewed += 1
  }
  return respond({ id, myVote: votes.get(id) ?? null })
}

// --- Exercise catalog ---
export const getExercises = () => respond(exercises)
export const getWorkoutPlans = () => respond(workoutPlans)

// --- Notifications ---
export const getNotifications = () => respond(notifications)
export function markNotificationRead(id: number) {
  const n = notifications.find(x => x.id === id)
  if (n) n.read = true
  return respond()
}
export function markAllNotificationsRead() {
  notifications.forEach(n => { n.read = true })
  return respond()
}

// --- Messages ---
export const getConversations = () => respond(conversations)
export function markConversationRead(id: number) {
  const c = conversations.find(x => x.id === id)
  if (c) c.unread = 0
  return respond()
}
export function sendMessage(conversationId: number, text: string) {
  const message: Message = { id: newId('m'), text, isMe: true, time: nowTime() }
  conversations.find(x => x.id === conversationId)?.messages.push(message)
  return respond(message)
}
