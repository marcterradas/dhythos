// Posts with their likes and comments. Whose posts I may see is decided by the database, not here.
import type { Comment, Post } from 'shared/types'
import type { PostRepo } from '@/api/ports'
import { POST, toRow } from '@/api/adapters/supabase/columns'
import { discard, signedUrls, upload } from '@/api/adapters/supabase/files'
import { run, storedUserId, supabase } from '@/api/adapters/supabase/client'

const REF = 'id,name,username,avatar'
const COMMENT = `id,text,created_at,user:profiles!post_comments_user_id_fkey(${REF})`
// ponytail: every comment comes with its post. Upgrade: the first ones and a count, once posts get long threads.
const SELECT = `*,kudos,kudoed,reported,user:profiles!posts_user_id_fkey!inner(${REF}),comments:post_comments(${COMMENT})`

const table = () => supabase.from('posts')
const newest = (limit: number) => table().select(SELECT).order('created_at', { ascending: false }).limit(limit)

const commentOf = ({ created_at, ...c }: any): Comment => ({ ...c, createdAt: created_at })
type Media = { type: 'image' | 'video'; path: string }
// `media` is written by its author's device: anything else in it is ignored, so it can't break someone's feed.
const mediaOf = (row: any): Media[] =>
  row.media.filter((m: any) => typeof m?.path === 'string' && (m.type === 'image' || m.type === 'video'))
const pathsOf = (rows: any[], type: Media['type']) =>
  rows.flatMap(mediaOf).flatMap(m => (m.type === type ? [m.path] : []))
const postOf = ({ created_at, user_id: _u, comments, ...p }: any, urls: Record<string, string>): Post => ({
  ...p,
  // A file that is gone (the workout's video was removed) is left out.
  media: mediaOf(p).flatMap(({ type, path }) => (urls[path] ? [{ type, url: urls[path] }] : [])),
  createdAt: created_at,
  comments: comments.map(commentOf).sort((a: Comment, b: Comment) => a.createdAt.localeCompare(b.createdAt)),
})
async function postsOf(rows: any[]) {
  const [photos, videos] = await Promise.all([
    signedUrls('post-photos', pathsOf(rows, 'image')),
    signedUrls('workout-videos', pathsOf(rows, 'video')),
  ])
  return rows.map(row => postOf(row, { ...photos, ...videos }))
}
const list = async (query: PromiseLike<{ data: any; error: unknown }>) => postsOf(await run(query))

async function get(id: string): Promise<Post | null> {
  const { data, error } = await table().select(SELECT).eq('id', id).maybeSingle()
  // 22P02 = not an id at all (a mistyped link).
  if (error && error.code !== '22P02') throw error
  return data && (await postsOf([data]))[0]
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
    const paths: string[] = []
    let id
    try {
      for (const photo of input.photos ?? []) paths.push(await upload('post-photos', photo))
      const media: Media[] = paths.map(path => ({ type: 'image', path }))
      if (input.video) media.unshift({ type: 'video', path: input.video })
      id = (
        await run(
          table()
            .insert({ ...toRow(POST, input), media })
            .select('id')
            .single(),
        )
      ).id
    } catch (e) {
      await discard('post-photos', paths)
      throw e
    }
    return (await get(id))!
  },
  async remove(id) {
    const gone = await run(table().delete().eq('id', id).select('media'))
    // Only the photos: the video belongs to the workout.
    await discard('post-photos', pathsOf(gone, 'image'))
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
