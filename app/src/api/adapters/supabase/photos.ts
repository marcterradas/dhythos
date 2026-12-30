// Photo files (Supabase Storage). Who may see each one is decided by the database (migration *_photos.sql).
import type { Photo } from 'shared/types'
import { newId } from '@/api/ids'
import { storedUserId, supabase } from '@/api/adapters/supabase/client'

type Bucket = 'avatars' | 'post-photos'
const HOUR = 3600

/** Saves it in my folder and returns its path. */
export async function upload(bucket: Bucket, photo: Photo): Promise<string> {
  const path = `${storedUserId()}/${newId('f')}.jpg`
  const bytes = Uint8Array.from(atob(photo.base64), c => c.charCodeAt(0))
  // A path is never written twice, so devices can keep the file for as long as they like.
  const options = { contentType: 'image/jpeg', cacheControl: `${365 * 24 * HOUR}` }
  const { error } = await supabase.storage.from(bucket).upload(path, bytes.buffer, options)
  if (error) throw error
  return path
}

/** Never throws: what used the file is already gone, and a file left behind is visible to nobody else. */
export async function discard(bucket: Bucket, paths: string[]) {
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
export async function signedUrls(paths: string[]): Promise<Record<string, string>> {
  const now = Date.now()
  const stale = [...new Set(paths)].filter(p => (signed.get(p)?.until ?? 0) < now)
  if (stale.length) {
    const { data, error } = await supabase.storage.from('post-photos').createSignedUrls(stale, HOUR)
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
