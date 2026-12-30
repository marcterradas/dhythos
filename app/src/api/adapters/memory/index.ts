// Temporary adapter: the ports on in-memory fixtures. Deleted once every port has its Supabase repo.
// ponytail: state lives in module memory, resets on reload.
import type { Ports } from '@/api/ports'
import { applyRating } from 'shared/domain/plan'
import { newId } from '@/api/ids'
import { respond } from '@/api/adapters/memory/respond'
import { conversations } from '@/api/adapters/memory/data/conversations'
import { publicRoutines } from '@/api/adapters/memory/data/publicRoutines'

type Row = { id: string }

function rowOf<T extends Row>(rows: T[], id: string): T {
  const row = rows.find(r => r.id === id)
  if (!row) throw new Error('Not found')
  return row
}

// --- Public routines ---
const myRatings = new Map<string, number>()
const rated = (p: (typeof publicRoutines)[number]) => ({ ...p, myRating: myRatings.get(p.id) ?? null })

export const memory: Omit<
  Ports,
  'draft' | 'auth' | 'journal' | 'goals' | 'routines' | 'plan' | 'exercises' | 'people' | 'posts' | 'notifications'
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
