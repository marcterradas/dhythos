// Photo and video files (Supabase Storage). Who may see each one is decided by the database (migrations *_photos.sql
// and *_workout_videos.sql).
import type { Photo, VideoFile } from 'shared/types'
import { videoType } from 'shared/domain/video'
import { newId } from '@/api/ids'
import { storedUserId, supabase } from '@/api/adapters/supabase/client'

type Bucket = 'avatars' | 'post-photos' | 'workout-videos'
const HOUR = 3600

/** Saves it in my folder and returns its path. */
async function save(bucket: Bucket, bytes: Uint8Array, contentType: string, extension: string): Promise<string> {
  const path = `${storedUserId()}/${newId('f')}.${extension}`
  // A path is never written twice, so devices can keep the file for as long as they like.
  const options = { contentType, cacheControl: `${365 * 24 * HOUR}` }
  const { error } = await supabase.storage.from(bucket).upload(path, bytes.buffer as ArrayBuffer, options)
  if (error) throw error
  return path
}

export const upload = (bucket: 'avatars' | 'post-photos', photo: Photo) =>
  save(
    bucket,
    Uint8Array.from(atob(photo.base64), c => c.charCodeAt(0)),
    'image/jpeg',
    'jpg',
  )

// ponytail: whole file in one request, no progress and no resuming. Upgrade: resumable uploads (tus).
export function uploadVideo({ bytes }: VideoFile) {
  const type = videoType(bytes)
  return save('workout-videos', bytes, type!, type === 'video/quicktime' ? 'mov' : 'mp4')
}

/** Never throws: what used the file is already gone, and a file left behind is visible to nobody else. */
export async function discard(bucket: Bucket, paths: string[]) {
  for (const p of paths) signed.delete(p)
  if (paths.length)
    await supabase.storage
      .from(bucket)
      .remove(paths)
      .catch(() => {})
}

export const publicUrl = (path: string) => supabase.storage.from('avatars').getPublicUrl(path).data.publicUrl
/** Path of a file of the avatars bucket from its address. */
export const avatarPath = (url: string | null) => url?.split('/avatars/')[1]

// Kept, so coming back to a screen shows the same address and the photo isn't downloaded again.
const signed = new Map<string, { url: string; until: number }>()

/** Path → address that works for an hour. Files I can't see, or that no longer exist, are left out. */
export async function signedUrls(bucket: Bucket, paths: string[]): Promise<Record<string, string>> {
  const now = Date.now()
  const stale = [...new Set(paths)].filter(p => (signed.get(p)?.until ?? 0) < now)
  if (stale.length) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrls(stale, HOUR)
    if (error) throw error
    // Ten minutes early, so an address never dies while it is on screen for the first time.
    for (const f of data) if (f.path && f.signedUrl) signed.set(f.path, { url: f.signedUrl, until: now + 50 * 60_000 })
  }
  return Object.fromEntries(
    paths.flatMap(p => {
      const s = signed.get(p)
      return s && s.until >= now ? [[p, s.url]] : []
    }),
  )
}
