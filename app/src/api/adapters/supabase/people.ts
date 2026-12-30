// Other athletes and who follows whom. What a private profile shows is decided by the database, not here.
import type { FollowState, Friend, Person, UserRef } from 'shared/types'
import type { PeopleRepo } from '@/api/ports'
import { PROFILE, fromRow } from '@/api/adapters/supabase/columns'
import { getProfile, updateProfile } from '@/api/adapters/supabase/profile'
import { avatarPath, discard, publicUrl, upload } from '@/api/adapters/supabase/photos'
import { run, storedUserId, supabase } from '@/api/adapters/supabase/client'

const REF = 'id,name,username,avatar'
const follows = () => supabase.from('follows')

async function followState(id: string): Promise<FollowState> {
  const row = await run(
    follows().select('accepted').eq('follower_id', storedUserId()).eq('followed_id', id).maybeSingle(),
  )
  return row ? (row.accepted ? 'following' : 'requested') : 'none'
}

/** Accepted follows with the person on the other side, newest first. */
const list = async (mine: string, other: string): Promise<UserRef[]> =>
  (
    await run(
      follows()
        .select(`person:profiles!follows_${other}_fkey(${REF})`)
        .eq(mine, storedUserId())
        .eq('accepted', true)
        .order('created_at', { ascending: false }),
    )
  ).map((f: any) => f.person)

export const people: PeopleRepo = {
  me: getProfile,
  async updateMe(patch) {
    await updateProfile(patch)
    return getProfile()
  },
  async setAvatar(photo) {
    const old = avatarPath((await getProfile()).avatar)
    const path = photo && (await upload('avatars', photo))
    await updateProfile({ avatar: path && publicUrl(path) })
    if (old) await discard('avatars', [old])
    return getProfile()
  },
  async find(username) {
    const row = await run(
      supabase.from('profiles').select('*,followers,following').eq('username', username).maybeSingle(),
    )
    if (!row) return null
    return {
      id: row.id,
      avatar: null,
      ...fromRow(PROFILE, row),
      stats: { followers: row.followers, following: row.following },
      follow: await followState(row.id),
    } as Person
  },
  suggestions: async () =>
    (await run(supabase.rpc('suggested_athletes'))).map(
      (row: any) => ({ id: row.id, avatar: null, ...fromRow(PROFILE, row) }) as Friend,
    ),
  async follows() {
    const [followers, following] = await Promise.all([
      list('followed_id', 'follower_id'),
      list('follower_id', 'followed_id'),
    ])
    return { followers, following }
  },
  async setFollow(id, on) {
    if (on)
      await run(
        follows().upsert({ followed_id: id }, { onConflict: 'follower_id,followed_id', ignoreDuplicates: true }),
      )
    else await run(follows().delete().eq('follower_id', storedUserId()).eq('followed_id', id))
    return on ? followState(id) : 'none'
  },
  async setFollower(id, on) {
    const query = on ? follows().update({ accepted: true }) : follows().delete()
    await run(query.eq('follower_id', id).eq('followed_id', storedUserId()))
  },
}
