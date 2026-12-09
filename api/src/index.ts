// The backend, as plain async functions. The app imports these through app/src/api (typed by
// ApiContract in shared/api.ts) and never sees where the data comes from.
// Now: in-memory fixtures in ./data. Next: replace each body with a Supabase query, same signature.
// ponytail: state lives in module memory — survives navigation, resets on reload.
import type {
  CustomExerciseInput,
  Exercise,
  Goal,
  GoalInput,
  JournalEntry,
  Message,
  PlanScope,
  BoardEntry,
  Post,
  PublicRoutine,
  Routine,
  RoutineInput,
  Session,
  StartFrom,
  UserRef,
  Workout,
  Ymd,
} from 'shared/types'
import { ymd } from 'shared/domain/dates'
import {
  completedOnly,
  editLoggedSets,
  endOf,
  entryFromSession,
  isAbandoned,
  startSession,
} from 'shared/domain/session'
import { exerciseGoal, validateGoal, weeklyGoal } from 'shared/domain/goals'
import { validateCustomExercise } from 'shared/domain/exercises'
import { validateMessage } from 'shared/domain/messages'
import { PIN_MAX } from 'shared/domain/achievements'
import { newId, respond } from './respond'
import { currentUser, friends, goals } from './data/user'
import { journalEntries } from './data/workouts'
import { plan, routines } from './data/routines'
import { applyRating, copyName, dropRoutine, editPlan, reschedule, validateRoutine } from 'shared/domain/plan'
import { feedPosts, motivationalQuotes, userPosts } from './data/social'
import { exercises } from './data/exercises'
import { publicRoutines } from './data/publicRoutines'
import { competitor } from './data/marks'
import { athletes, boardMarks } from './data/boardMarks'
import { groupOf, eventOf, marksFrom } from 'shared/domain/rankeds'
import { notifications } from './data/notifications'
import { conversations } from './data/conversations'
import { personOf } from './data/directory'
import { workoutsOf } from './data/publicWorkouts'

const nowTime = () => new Date().toTimeString().slice(0, 5)

// --- Me ---
export const getMe = () => respond(currentUser)
export function updateMe(patch: Partial<typeof currentUser>) {
  if (patch.pinnedAchievements) patch = { ...patch, pinnedAchievements: patch.pinnedAchievements.slice(0, PIN_MAX) }
  return respond(Object.assign(currentUser, patch))
}

// --- Users ---
export const getUser = (handle: string) => respond(personOf(handle))
export const getUserWorkouts = (handle: string) => respond(workoutsOf(handle))
// ponytail: fixtures only have posts for me; other athletes' posts come from the feed.
export const getUserPosts = (handle: string): Promise<Post[]> =>
  respond(handle === currentUser.username ? userPosts : feedPosts.filter(p => p.user.username === handle))
export const getSuggestions = () => respond(friends)
// ponytail: the board athletes stand in for both lists, so they're shorter than my follower counts.
// Upgrade: a follows table.
const refOf = ({ id, name, username, avatar }: UserRef) => ({ id, name, username, avatar })
export const getFollows = () =>
  respond({ followers: athletes.map(refOf), following: athletes.filter(a => a.followed).map(refOf) })

// --- Journal ---
export const getJournal = () => respond(journalEntries)
export function createJournalEntry(entry: Omit<JournalEntry, 'id'>) {
  // Server re-checks what the form checked: done sessions can't be in the future (plan those instead).
  if (!entry.title?.trim() || entry.date > ymd(new Date())) return Promise.reject(new Error('Invalid entry'))
  const created = { ...entry, id: newId('j') }
  journalEntries.unshift(created)
  return respond(created)
}
export const getJournalEntry = (id: string) => respond(journalEntries.find(e => e.id === id) ?? null)
export function updateJournalEntry(
  id: string,
  patch: Pick<JournalEntry, 'title' | 'notes' | 'satisfaction'> & Partial<Pick<JournalEntry, 'exercises'>>,
) {
  const e = journalEntries.find(x => x.id === id)
  const rate = patch.satisfaction
  if (!e || !patch.title?.trim() || (rate != null && !(Number.isInteger(rate) && rate >= 1 && rate <= 5)))
    return Promise.reject(new Error('Invalid edit'))
  const sets = patch.exercises && editLoggedSets(patch.exercises)
  if (sets && Object.keys(sets.errors).length) return Promise.reject(new Error('Invalid sets'))
  Object.assign(e, { title: patch.title.trim(), notes: patch.notes?.trim() ?? '', satisfaction: rate ?? null })
  if (sets) Object.assign(e, { exercises: sets.exercises, volumeKg: sets.volumeKg || undefined })
  return respond(e)
}
export function setEntryVideo(id: string, video: boolean) {
  const e = journalEntries.find(x => x.id === id)
  if (!e) return Promise.reject(new Error('Entry not found'))
  e.video = !!video
  return respond(e)
}
// Stats, calendar and charts derive from the entries on every load, so deleting recalculates them.
export function deleteJournalEntry(id: string) {
  const i = journalEntries.findIndex(e => e.id === id)
  if (i > -1) journalEntries.splice(i, 1)
  return respond()
}

// --- Goals ---
export const getGoals = () => respond(goals)
export function saveGoal(input: GoalInput & { id?: string }) {
  const errors = validateGoal(input)
  if (Object.keys(errors).length) return Promise.reject(Object.assign(new Error('Invalid goal'), { errors }))
  const { id, ...fields } = input
  const same = id
    ? goals.find(g => g.id === id)
    : input.type === 'weekly'
      ? weeklyGoal(goals)
      : exerciseGoal(goals, input.exercise)
  if (id && !same) return Promise.reject(new Error('Goal not found'))
  if (same) {
    // The new definition replaces the old one whole, so fields of a previous type never linger.
    const i = goals.indexOf(same)
    goals[i] = { ...fields, id: same.id, startDate: same.startDate }
    return respond(goals[i])
  }
  const goal: Goal = { ...fields, id: newId('g'), startDate: ymd(new Date()) }
  goals.unshift(goal)
  return respond(goal)
}
export function deleteGoal(id: string) {
  const i = goals.findIndex(g => g.id === id)
  if (i > -1) goals.splice(i, 1)
  return respond()
}

// --- Active workout ---
// ponytail: the draft lives in module memory + localStorage when there is one (web), so it survives
// navigation everywhere and a refresh on web. Upgrade: a `drafts` table (or AsyncStorage on native).
const DRAFT_KEY = 'fj.activeWorkout'
type KV = { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
const kv = (globalThis as { localStorage?: KV }).localStorage
let active: Session | null = (() => {
  try {
    return JSON.parse(kv?.getItem(DRAFT_KEY) ?? 'null')
  } catch {
    return null
  }
})()
function setActive(s: Session | null) {
  active = s
  if (s) kv?.setItem(DRAFT_KEY, JSON.stringify(s))
  else kv?.removeItem(DRAFT_KEY)
}

// ponytail: checked lazily on read, no timer. Upgrade: a scheduled job once drafts live in the DB.
// Title stays as typed (empty if cleared): the api has no translated "untitled" here.
/** An abandoned workout (domain isAbandoned) is saved as it stood at its last ticked set, or dropped if empty. */
function closeAbandoned() {
  const now = Date.now()
  if (!active || !isAbandoned(active, now)) return
  if (completedOnly(active.exercises).length)
    journalEntries.unshift(entryFromSession(active, {}, endOf(active, now)) as JournalEntry)
  setActive(null)
}

export function getActiveWorkout() {
  closeAbandoned()
  return respond(active)
}

export function startWorkout(from: StartFrom, untitled: string) {
  closeAbandoned()
  if (active) return respond(active) // never silently overwrite a running workout
  const pick = (): (Pick<Workout, 'title' | 'sport' | 'exercises'> & { templateId?: string }) | null => {
    if (from.kind === 'routine') {
      const r = routines.find(x => x.id === from.id)
      return r ? { ...r, templateId: r.id } : null
    }
    if (from.kind === 'repeat') {
      const e = journalEntries.find(x => x.id === from.id)
      return e
        ? {
            title: e.title,
            sport: e.sport,
            templateId: e.templateId ?? undefined,
            exercises: (e.exercises ?? []).map(x => ({ name: x.name, sets: x.sets.length, reps: '', mode: x.mode })),
          }
        : null
    }
    return null
  }
  const src = pick()
  setActive(
    startSession(
      {
        title: src?.title || untitled,
        sport: src?.sport ?? 'strength',
        templateId: src?.templateId ?? null,
        lines: src?.exercises ?? [],
      },
      journalEntries,
      Date.now(),
    ),
  )
  return respond(active!)
}

export function saveActiveWorkout(session: Session) {
  if (active?.id === session.id) setActive({ ...session, touchedAt: Date.now() })
  return respond(active ?? session)
}

export function discardActiveWorkout() {
  setActive(null)
  return respond()
}

export function finishWorkout(feedback: {
  satisfaction: number | null
  reflection: string
  untitled: string
}): Promise<JournalEntry> {
  const done = active && journalEntries.find(e => e.id === active!.id)
  if (done) {
    setActive(null)
    return respond(done)
  }
  if (!active) return Promise.reject(new Error('No workout in progress'))
  // Server re-runs the domain validation: only completed, valid sets count.
  if (!completedOnly(active.exercises).length) return Promise.reject(new Error('Complete at least one set to save'))
  const entry = entryFromSession(active, feedback, endOf(active, Date.now())) as JournalEntry
  journalEntries.unshift(entry)
  setActive(null)
  return respond(entry)
}

// --- Routines ---
const withLastUsed = (r: Routine): Routine => ({
  ...r,
  lastUsed:
    journalEntries
      .filter(e => e.templateId === r.id)
      .map(e => e.date)
      .sort()
      .at(-1) ?? null,
})
export const getRoutines = () => respond(routines.map(withLastUsed))
export const getRoutine = (id: string) =>
  respond(routines.find(r => r.id === id) ? withLastUsed(routines.find(r => r.id === id)!) : null)
/** Server re-runs the same validation as the editor. Exercises get fresh ids so a copy never shares lines. */
export function saveRoutine(input: RoutineInput) {
  const errors = validateRoutine(input)
  if (Object.keys(errors).length) return Promise.reject(Object.assign(new Error('Invalid routine'), { errors }))
  const clean = {
    title: input.title.trim(),
    sport: input.sport,
    notes: input.notes.trim(),
    durationMin: input.durationMin,
    from: input.from ?? null,
    exercises: input.exercises.map(x => ({
      id: x.id ?? newId('rx'),
      name: x.name.trim(),
      sets: x.sets,
      reps: String(x.reps ?? '').trim(),
      mode: x.mode,
      restSec: x.restSec,
    })),
  }
  const existing = input.id ? routines.find(r => r.id === input.id) : null
  if (existing) return respond(withLastUsed(Object.assign(existing, clean)))
  const created: Routine = {
    ...clean,
    sourceId: input.sourceId ?? null,
    id: newId('rt'),
    createdAt: ymd(new Date()),
    lastUsed: null,
  }
  routines.unshift(created)
  return respond(created)
}
export function duplicateRoutine(id: string) {
  const src = routines.find(r => r.id === id)
  if (!src) return Promise.reject(new Error('Routine not found'))
  const { id: _id, createdAt: _c, lastUsed: _l, ...rest } = src
  return saveRoutine({
    ...rest,
    title: copyName(
      src.title,
      routines.map(r => r.title),
    ),
    exercises: rest.exercises.map(({ id: _x, ...x }) => x),
  })
}
export function deleteRoutine(id: string) {
  const i = routines.findIndex(r => r.id === id)
  if (i > -1) routines.splice(i, 1)
  Object.assign(plan, dropRoutine(plan, id, ymd(new Date())))
  return respond()
}

// --- Public routines (Explore › Workouts) ---
// ponytail: one user, so my ratings are a module-level map. Upgrade: a routine_ratings table (user_id, routine_id, stars).
const myRatings = new Map<string, number>()
const asSeen = (p: (typeof publicRoutines)[number]): PublicRoutine => ({
  ...p,
  myRating: myRatings.get(p.id) ?? null,
  savedAs: routines.find(r => r.sourceId === p.id)?.id ?? null,
})
export const getPublicRoutines = () => respond(publicRoutines.map(asSeen))
export function getPublicRoutine(id: string) {
  const p = publicRoutines.find(x => x.id === id)
  return respond(p ? asSeen(p) : null)
}
/** A personal, editable copy: attribution + sourceId; the public one is never touched by later edits. */
export async function saveToJournal(publicId: string) {
  const p = publicRoutines.find(x => x.id === publicId)
  if (!p) throw new Error('Routine not found')
  const taken = routines.map(r => r.title)
  const created = await saveRoutine({
    title: taken.includes(p.title) ? copyName(p.title, taken) : p.title,
    sport: p.sport,
    durationMin: p.durationMin,
    notes: p.description,
    from: { name: p.creator.name, username: p.creator.username },
    sourceId: p.id,
    exercises: p.exercises.map(({ id: _x, ...x }) => x),
  })
  p.saves += 1
  return created
}
export function rateRoutine(publicId: string, stars: number) {
  const p = publicRoutines.find(x => x.id === publicId)
  if (!p) return Promise.reject(new Error('Routine not found'))
  try {
    Object.assign(p, applyRating(p.rating, p.ratings, myRatings.get(p.id) ?? null, stars))
  } catch (e) {
    return Promise.reject(e)
  }
  myRatings.set(p.id, stars)
  return respond(asSeen(p))
}

// --- Weekly plan ---
export const getPlan = () => respond(plan)
export function setPlannedRoutines(date: Ymd, routineIds: string[], scope: PlanScope) {
  const known = routineIds.filter(id => routines.some(r => r.id === id))
  Object.assign(
    plan,
    editPlan(plan, date, known, scope, () => newId('pr')),
  )
  return respond(plan)
}
/** Move a planned routine from one date to another (to = null: skip it). Only past dates can be skipped or moved from, onto today or later. */
export function reschedulePlanned(routineId: string, from: Ymd, to: Ymd | null) {
  const today = ymd(new Date())
  if (from >= today || (to && to < today)) return Promise.reject(new Error('Invalid reschedule'))
  Object.assign(
    plan,
    reschedule(plan, routineId, from, to, () => newId('pr')),
  )
  return respond(plan)
}

// --- Feed ---
// ponytail: reports are only stored (one user, module-level set). Upgrade: reports table + moderation that drops the mark.
const reports = new Set<string>()
const withReport = (p: Post) => ({ ...p, reported: reports.has(p.id) })
export const getFeed = () => respond(feedPosts.map(withReport))
export function getPost(id: string) {
  const post = [...feedPosts, ...userPosts].find(p => p.id === id)
  return respond(post ? withReport(post) : null)
}
export function reportVideo(postId: string) {
  const post = feedPosts.find(p => p.id === postId)
  if (!post?.media?.some(m => m.type === 'video')) return Promise.reject(new Error('Nothing to report'))
  reports.add(postId)
  return respond({ id: postId, reported: true as const })
}
export const getQuote = () => respond(motivationalQuotes[new Date().getDate() % motivationalQuotes.length])

// --- Rankeds ---
// Marks are derived from the Journal on every read: entries with video only, no review (MVP).
const myMarks = () => marksFrom(journalEntries, competitor)
export const getRankeds = () => respond({ competitor, marks: myMarks() })
/** Public view: my marks join the others; bodyweight becomes its category (lower bound) and is dropped. */
export function getBoardEntries(): Promise<BoardEntry[]> {
  const mine: BoardEntry[] = myMarks().map(m => ({
    id: m.id,
    athlete: { id: currentUser.id, name: currentUser.name, username: currentUser.username, avatar: currentUser.avatar },
    followed: false,
    me: true,
    region: competitor?.region ?? null,
    eventId: m.eventId,
    division: m.division,
    category:
      eventOf(m.eventId)!.kind === 'strength' ? (groupOf(m.eventId, m.division, m.bodyweightKg)?.lower ?? null) : null,
    value: m.value,
    date: m.date,
  }))
  return respond([...boardMarks, ...mine])
}

// --- Exercise catalog ---
// ponytail: one user, so favorites are a module-level set. Upgrade: a user_favorites table.
const favorites = new Set<string>(['e1', 'e3'])
export const getExercises = () => respond(exercises.map(e => ({ ...e, favorite: favorites.has(e.id) })))
export function createExercise(input: CustomExerciseInput) {
  if (Object.keys(validateCustomExercise(input)).length) return Promise.reject(new Error('Invalid exercise'))
  const created: Exercise = {
    id: newId('cx'),
    name: input.name.trim(),
    sport: input.sport,
    mode: input.mode,
    muscle: input.muscle.trim(),
    equipment: input.equipment.trim(),
    bodyPart: '',
    secondary: [],
    steps: [],
    synonyms: [],
    source: '',
    custom: true,
  }
  exercises.push(created)
  return respond(created)
}
export function updateExercise(id: string, input: CustomExerciseInput) {
  const e = exercises.find(x => x.id === id && x.custom)
  if (!e || Object.keys(validateCustomExercise(input)).length) return Promise.reject(new Error('Invalid exercise'))
  Object.assign(e, {
    name: input.name.trim(),
    sport: input.sport,
    mode: input.mode,
    muscle: input.muscle.trim(),
    equipment: input.equipment.trim(),
  })
  return respond(e)
}
export function toggleFavoriteExercise(id: string) {
  if (!favorites.delete(id)) favorites.add(id)
  return respond({ id, favorite: favorites.has(id) })
}

// --- Notifications ---
export const getNotifications = () => respond(notifications)
export function markNotificationRead(id: number) {
  const n = notifications.find(x => x.id === id)
  if (n) n.read = true
  return respond()
}
export function markAllNotificationsRead() {
  notifications.forEach(n => {
    n.read = true
  })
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
  const c = conversations.find(x => x.id === conversationId)
  if (!c || validateMessage(text)) return Promise.reject(new Error('Invalid message'))
  const message: Message = { id: newId('m'), text: text.trim(), isMe: true, time: nowTime() }
  c.messages.push(message)
  return respond(message)
}
