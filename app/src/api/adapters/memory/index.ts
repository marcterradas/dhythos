// Temporary adapter: the ports on in-memory fixtures. Deleted once every port has its Supabase repo.
// ponytail: state lives in module memory, resets on reload.
import type { Friend, Person, Post, UserRef } from 'shared/types'
import type { Ports } from '@/api/ports'
import { applyRating } from 'shared/domain/plan'
import { newId } from '@/api/ids'
import { respond } from '@/api/adapters/memory/respond'
import { athletes, boardMarks } from '@/api/adapters/memory/data/boardMarks'
import { conversations } from '@/api/adapters/memory/data/conversations'
import { exercises } from '@/api/adapters/memory/data/exercises'
import { competitor } from '@/api/adapters/memory/data/marks'
import { notifications } from '@/api/adapters/memory/data/notifications'
import { publicRoutines } from '@/api/adapters/memory/data/publicRoutines'
import { workoutsOf } from '@/api/adapters/memory/data/publicWorkouts'
import { plan, routines } from '@/api/adapters/memory/data/routines'
import { feedPosts, userPosts } from '@/api/adapters/memory/data/social'
import { currentUser, friends, goals } from '@/api/adapters/memory/data/user'
import { journalEntries } from '@/api/adapters/memory/data/workouts'

type Row = { id: string }

function rowOf<T extends Row>(rows: T[], id: string): T {
  const row = rows.find(r => r.id === id)
  if (!row) throw new Error('Not found')
  return row
}
function drop(rows: Row[], id: string) {
  const i = rows.findIndex(r => r.id === id)
  if (i > -1) rows.splice(i, 1)
}

// --- People ---
const following = new Set(athletes.filter(a => a.followed).map(a => a.id))
const refOf = ({ id, name, username, avatar }: UserRef) => ({ id, name, username, avatar })

const sportOf = (a: (typeof athletes)[number]) => {
  const event = Object.keys(a.levels)[0]
  return event.startsWith('run') ? 'Running' : event.startsWith('cycle') ? 'Cycling' : 'Strength'
}
const people: Friend[] = athletes.map(
  a => friends.find(f => f.id === a.id) ?? { ...refOf(a), id: a.id, sport: sportOf(a) },
)

const me = () => ({
  ...currentUser,
  // ponytail: every sample athlete follows me.
  stats: { followers: people.length, following: following.size },
})

function find(handle: string): Person | null {
  const key = handle.replace(/^@/, '')
  if (key === currentUser.username || key === currentUser.id) return me()
  const p = people.find(x => x.username === key || x.id === key)
  return p ? { ...p, followed: following.has(p.id) } : null
}

// --- Posts ---
const reports = new Set<string>()
const allPosts = () => [...userPosts, ...feedPosts]
const seen = (p: Post): Post => ({ ...p, reported: reports.has(p.id) })

// --- Exercises, public routines ---
const favorites = new Set(['e1', 'e3'])
const myRatings = new Map<string, number>()
const rated = (p: (typeof publicRoutines)[number]) => ({ ...p, myRating: myRatings.get(p.id) ?? null })

export const memory: Omit<Ports, 'draft' | 'auth'> = {
  journal: {
    list: () => respond(journalEntries),
    get: id => respond(journalEntries.find(e => e.id === id) ?? null),
    async insert(entry) {
      const stored = journalEntries.find(e => e.id === entry.id)
      if (stored) return respond(stored)
      const created = { ...entry, id: entry.id ?? newId('j') }
      journalEntries.unshift(created)
      return respond(created)
    },
    update: async (id, patch) => respond(Object.assign(rowOf(journalEntries, id), patch)),
    async remove(id) {
      drop(journalEntries, id)
      return respond()
    },
  },

  goals: {
    list: () => respond(goals),
    async insert(goal) {
      const created = { ...goal, id: newId('g') }
      goals.unshift(created)
      return respond(created)
    },
    async replace(goal) {
      goals[goals.indexOf(rowOf(goals, goal.id))] = goal
      return respond(goal)
    },
    async remove(id) {
      drop(goals, id)
      return respond()
    },
  },

  routines: {
    list: () => respond(routines),
    get: id => respond(routines.find(r => r.id === id) ?? null),
    async insert(routine) {
      const created = { ...routine, id: newId('rt'), lastUsed: null }
      routines.unshift(created)
      const source = publicRoutines.find(p => p.id === routine.sourceId)
      if (source) source.saves += 1
      return respond(created)
    },
    update: async (id, patch) => respond(Object.assign(rowOf(routines, id), patch)),
    async remove(id) {
      drop(routines, id)
      return respond()
    },
  },

  plan: {
    get: () => respond(plan),
    save: async next => respond(Object.assign(plan, next)),
  },

  publicRoutines: {
    list: () => respond(publicRoutines.map(rated)),
    get: id => {
      const p = publicRoutines.find(x => x.id === id)
      return respond(p ? rated(p) : null)
    },
    async rate(id, stars) {
      const p = rowOf(publicRoutines, id)
      Object.assign(p, applyRating(p.rating, p.ratings, myRatings.get(id) ?? null, stars))
      myRatings.set(id, stars)
      return respond(rated(p))
    },
  },

  exercises: {
    list: () => respond(exercises.map(e => ({ ...e, favorite: favorites.has(e.id) }))),
    async insert(exercise) {
      const created = { ...exercise, id: newId('cx') }
      exercises.push(created)
      return respond(created)
    },
    update: async (id, patch) =>
      respond(
        Object.assign(
          rowOf(
            exercises.filter(e => e.custom),
            id,
          ),
          patch,
        ),
      ),
    async setFavorite(id, on) {
      if (on) favorites.add(id)
      else favorites.delete(id)
      return respond()
    },
  },

  people: {
    me: () => respond(me()),
    async updateMe(patch) {
      Object.assign(currentUser, patch)
      return respond(me())
    },
    find: handle => respond(find(handle)),
    workoutsOf: handle => respond(workoutsOf(handle)),
    suggestions: () => respond(people.filter(p => !following.has(p.id))),
    follows: () =>
      respond({ followers: people.map(refOf), following: people.filter(p => following.has(p.id)).map(refOf) }),
    async setFollow(userId, on) {
      if (on) following.add(rowOf(people, userId).id)
      else following.delete(userId)
      return respond()
    },
  },

  posts: {
    feed: () => respond(feedPosts.map(seen)),
    byUser: handle =>
      respond(
        allPosts()
          .filter(p => p.user.username === handle)
          .map(seen),
      ),
    get: id => {
      const post = allPosts().find(p => p.id === id)
      return respond(post ? seen(post) : null)
    },
    async insert(input) {
      const created: Post = {
        ...input,
        id: newId('p'),
        user: refOf(currentUser),
        createdAt: new Date().toISOString(),
        kudos: 0,
        kudoed: false,
        comments: [],
      }
      userPosts.unshift(created)
      return respond(created)
    },
    async setKudos(id, on) {
      const post = rowOf(allPosts(), id)
      if (post.kudoed !== on) Object.assign(post, { kudoed: on, kudos: post.kudos + (on ? 1 : -1) })
      return respond()
    },
    async addComment(id, text) {
      const comment = { user: currentUser.name, avatar: currentUser.avatar, text }
      rowOf(allPosts(), id).comments.push(comment)
      return respond(comment)
    },
    async report(id) {
      reports.add(id)
      return respond()
    },
  },

  rankeds: {
    competitor: () => respond(competitor),
    board: () => respond(boardMarks.map(b => ({ ...b, followed: following.has(b.athlete.id ?? '') }))),
  },

  notifications: {
    list: () => respond(notifications),
    async markRead(id) {
      rowOf(notifications, id).read = true
      return respond()
    },
    async markAllRead() {
      notifications.forEach(n => (n.read = true))
      return respond()
    },
  },

  conversations: {
    list: () => respond(conversations),
    async markRead(id) {
      rowOf(conversations, id).unread = 0
      return respond()
    },
    async send(id, text) {
      const message = { id: newId('m'), text, isMe: true, createdAt: new Date().toISOString() }
      rowOf(conversations, id).messages.push(message)
      return respond(message)
    },
  },
}
