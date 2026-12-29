// Temporary adapter: the ports on in-memory fixtures. Deleted once every port has its Supabase repo.
// ponytail: state lives in module memory, resets on reload.
import type { Post } from 'shared/types'
import type { Ports } from '@/api/ports'
import { applyRating } from 'shared/domain/plan'
import { newId } from '@/api/ids'
import { respond } from '@/api/adapters/memory/respond'
import { conversations } from '@/api/adapters/memory/data/conversations'
import { publicRoutines } from '@/api/adapters/memory/data/publicRoutines'
import { getProfile } from '@/api/adapters/supabase/profile'

type Row = { id: string }

function rowOf<T extends Row>(rows: T[], id: string): T {
  const row = rows.find(r => r.id === id)
  if (!row) throw new Error('Not found')
  return row
}

// --- Posts ---
const reports = new Set<string>()
// None until there is a screen to write them: example posts would link to people who don't exist.
const posts: Post[] = []
const seen = (p: Post): Post => ({ ...p, reported: reports.has(p.id) })

// --- Public routines ---
const myRatings = new Map<string, number>()
const rated = (p: (typeof publicRoutines)[number]) => ({ ...p, myRating: myRatings.get(p.id) ?? null })

export const memory: Omit<
  Ports,
  'draft' | 'auth' | 'journal' | 'goals' | 'routines' | 'plan' | 'exercises' | 'people' | 'notifications'
> = {
  publicRoutines: {
    list: () => respond(publicRoutines.map(rated)),
    get: id => {
      const p = publicRoutines.find(x => x.id === id)
      return respond(p ? rated(p) : null)
    },
    byUser: () => respond([]),
    async rate(id, stars) {
      const p = rowOf(publicRoutines, id)
      Object.assign(p, applyRating(p.rating, p.ratings, myRatings.get(id) ?? null, stars))
      myRatings.set(id, stars)
      return respond(rated(p))
    },
  },

  posts: {
    feed: () => respond(posts.map(seen)),
    byUser: handle => respond(posts.filter(p => p.user.username === handle).map(seen)),
    get: id => {
      const post = posts.find(p => p.id === id)
      return respond(post ? seen(post) : null)
    },
    async insert(input) {
      const created: Post = {
        ...input,
        id: newId('p'),
        user: await getProfile().then(({ id, name, username, avatar }) => ({ id, name, username, avatar })),
        createdAt: new Date().toISOString(),
        kudos: 0,
        kudoed: false,
        comments: [],
      }
      posts.unshift(created)
      return respond(created)
    },
    async setKudos(id, on) {
      const post = rowOf(posts, id)
      if (post.kudoed !== on) Object.assign(post, { kudoed: on, kudos: post.kudos + (on ? 1 : -1) })
      return respond()
    },
    async addComment(id, text) {
      const { name, avatar } = await getProfile()
      const comment = { user: name, avatar, text }
      rowOf(posts, id).comments.push(comment)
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
    board: () => respond([]),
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
