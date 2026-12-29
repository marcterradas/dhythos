// Temporary adapter: the ports on in-memory fixtures. Deleted once every port has its Supabase repo.
// ponytail: state lives in module memory, resets on reload.
import type { Friend, Person, Post, UserRef } from 'shared/types'
import type { Ports } from '@/api/ports'
import { applyRating } from 'shared/domain/plan'
import { newId } from '@/api/ids'
import { respond } from '@/api/adapters/memory/respond'
import { athletes, boardMarks } from '@/api/adapters/memory/data/boardMarks'
import { conversations } from '@/api/adapters/memory/data/conversations'
import { notifications } from '@/api/adapters/memory/data/notifications'
import { publicRoutines } from '@/api/adapters/memory/data/publicRoutines'
import { workoutsOf } from '@/api/adapters/memory/data/publicWorkouts'
import { feedPosts } from '@/api/adapters/memory/data/social'
import { friends } from '@/api/adapters/memory/data/user'
import { getProfile, updateProfile } from '@/api/adapters/supabase/profile'

type Row = { id: string }

function rowOf<T extends Row>(rows: T[], id: string): T {
  const row = rows.find(r => r.id === id)
  if (!row) throw new Error('Not found')
  return row
}

// --- People ---
// Like any new account: following nobody, no followers.
const following = new Set<string>()
const refOf = ({ id, name, username, avatar }: UserRef) => ({ id, name, username, avatar })

const sportOf = (a: (typeof athletes)[number]) => {
  const event = Object.keys(a.levels)[0]
  return event.startsWith('run') ? 'Running' : event.startsWith('cycle') ? 'Cycling' : 'Strength'
}
const people: Friend[] = athletes.map(
  a => friends.find(f => f.id === a.id) ?? { ...refOf(a), id: a.id, sport: sportOf(a) },
)

// My profile is real; only the counts come from here.
const me = async () => ({ ...(await getProfile()), stats: { followers: 0, following: following.size } })

async function find(handle: string): Promise<Person | null> {
  const key = handle.replace(/^@/, '')
  const p = people.find(x => x.username === key || x.id === key)
  if (p) return { ...p, followed: following.has(p.id) }
  const mine = await me()
  return key === mine.username || key === mine.id ? mine : null
}

// --- Posts ---
const reports = new Set<string>()
const myPosts: Post[] = []
const allPosts = () => [...myPosts, ...feedPosts]
const seen = (p: Post): Post => ({ ...p, reported: reports.has(p.id) })

// --- Public routines ---
const myRatings = new Map<string, number>()
const rated = (p: (typeof publicRoutines)[number]) => ({ ...p, myRating: myRatings.get(p.id) ?? null })

export const memory: Omit<Ports, 'draft' | 'auth' | 'journal' | 'goals' | 'routines' | 'plan' | 'exercises'> = {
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

  people: {
    me,
    async updateMe(patch) {
      await updateProfile(patch)
      return me()
    },
    find,
    workoutsOf: handle => respond(workoutsOf(handle)),
    suggestions: () => respond(people.filter(p => !following.has(p.id))),
    follows: () => respond({ followers: [], following: people.filter(p => following.has(p.id)).map(refOf) }),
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
        user: refOf(await getProfile()),
        createdAt: new Date().toISOString(),
        kudos: 0,
        kudoed: false,
        comments: [],
      }
      myPosts.unshift(created)
      return respond(created)
    },
    async setKudos(id, on) {
      const post = rowOf(allPosts(), id)
      if (post.kudoed !== on) Object.assign(post, { kudoed: on, kudos: post.kudos + (on ? 1 : -1) })
      return respond()
    },
    async addComment(id, text) {
      const { name, avatar } = await getProfile()
      const comment = { user: name, avatar, text }
      rowOf(allPosts(), id).comments.push(comment)
      return respond(comment)
    },
    async report(id) {
      reports.add(id)
      return respond()
    },
  },

  rankeds: {
    // Nobody can join yet, so nobody competes.
    competitor: () => respond(null),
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
