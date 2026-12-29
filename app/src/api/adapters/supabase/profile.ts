// My own profile: what everyone sees (profiles) and what only I see (profile_private).
import type { User } from 'shared/types'
import { ymd } from 'shared/domain/dates'
import { PROFILE, PROFILE_PRIVATE, fromRow, toRow } from '@/api/adapters/supabase/columns'
import { run, storedUserId, supabase } from '@/api/adapters/supabase/client'

const TABLES = [
  { name: 'profiles', key: 'id', columns: PROFILE },
  { name: 'profile_private', key: 'user_id', columns: PROFILE_PRIVATE },
]

/** Without the follower counts: they come with the follows. */
export async function getProfile(): Promise<Omit<User, 'stats'>> {
  const id = storedUserId()
  const [seen, hidden] = await Promise.all(TABLES.map(t => run(supabase.from(t.name).select().eq(t.key, id).single())))
  return {
    id: seen.id,
    avatar: null,
    joinedAt: ymd(new Date(seen.created_at)),
    ...fromRow(PROFILE, seen),
    ...fromRow(PROFILE_PRIVATE, hidden),
  } as Omit<User, 'stats'>
}

export async function updateProfile(patch: Partial<User>) {
  for (const t of TABLES) {
    const row = toRow(t.columns, patch)
    if (!Object.keys(row).length) continue
    const { error } = await supabase.from(t.name).update(row).eq(t.key, storedUserId())
    // 23505 = unique: the handle belongs to someone else.
    if (error?.code === '23505') throw Object.assign(new Error('Handle taken'), { errors: { username: 'taken' } })
    if (error) throw error
  }
}
