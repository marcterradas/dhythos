// Posts with their likes and comments. Whose posts I may see is decided by the database, not here.
import type { Comment, Post } from 'shared/types'
import type { PostRepo } from '@/api/ports'
import { POST, toRow } from '@/api/adapters/supabase/columns'
import { run, storedUserId, supabase } from '@/api/adapters/supabase/client'

const REF = 'id,name,username,avatar'
const COMMENT = `id,text,created_at,user:profiles!post_comments_user_id_fkey(${REF})`
// ponytail: every comment comes with its post. Upgrade: the first ones and a count, once posts get long threads.
const SELECT = `*,kudos,kudoed,reported,user:profiles!posts_user_id_fkey!inner(${REF}),comments:post_comments(${COMMENT})`

const table = () => supabase.from('posts')
const newest = (limit: number) => table().select(SELECT).order('created_at', { ascending: false }).limit(limit)

const commentOf = ({ created_at, ...c }: any): Comment => ({ ...c, createdAt: created_at })
const postOf = ({ created_at, user_id: _u, comments, ...p }: any): Post => ({
  ...p,
  createdAt: created_at,
  comments: comments.map(commentOf).sort((a: Comment, b: Comment) => a.createdAt.localeCompare(b.createdAt)),
})
const list = async (query: PromiseLike<{ data: any; error: unknown }>) => (await run(query)).map(postOf)

async function get(id: string): Promise<Post | null> {
  const { data, error } = await table().select(SELECT).eq('id', id).maybeSingle()
  // 22P02 = not an id at all (a mistyped link).
  if (error && error.code !== '22P02') throw error
  return data && postOf(data)
}

/** One row per person and post: repeating it changes nothing. */
const mark = (name: string, person: string, id: string) =>
  run(supabase.from(name).upsert({ post_id: id }, { onConflict: `post_id,${person}`, ignoreDuplicates: true }))

export const posts: PostRepo = {
  feed: limit => list(newest(limit).eq('in_feed', true)),
  latest: limit => list(newest(limit).eq('user.is_private', false)),
  byUser: (username, limit) => list(newest(limit).eq('user.username', username)),
  get,
  async insert(input) {
    const { id } = await run(table().insert(toRow(POST, input)).select('id').single())
    return (await get(id))!
  },
  async remove(id) {
    await run(table().delete().eq('id', id))
  },
  async setKudos(id, on) {
    if (on) await mark('post_kudos', 'user_id', id)
    else await run(supabase.from('post_kudos').delete().eq('post_id', id).eq('user_id', storedUserId()))
  },
  addComment: async (id, text) =>
    commentOf(await run(supabase.from('post_comments').insert({ post_id: id, text }).select(COMMENT).single())),
  async removeComment(id) {
    await run(supabase.from('post_comments').delete().eq('id', id))
  },
  async report(id) {
    await mark('post_reports', 'reporter_id', id)
  },
}
