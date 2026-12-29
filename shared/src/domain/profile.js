// The profile form. Same limits as the database (api/supabase/migrations, profiles and profile_private).
import { num } from 'shared/domain/session'

/** Form strings → profile. A blank height or weight empties it. */
export const profileFromForm = form => ({
  name: form.name.trim(),
  username: form.username.trim().replace(/^@/, '').toLowerCase(),
  bio: form.bio.trim(),
  location: form.location.trim(),
  sex: form.sex || 'unset',
  heightCm: num(form.heightCm.trim()),
  weightKg: num(form.weightKg.trim()),
})

/** field → error code ('required' | 'tooLong' | 'format' | 'range'); empty = valid. Only checks the fields it gets. */
export function validateProfile(p) {
  const errors = {}
  const tooLong = (key, max) => {
    if (p[key]?.length > max) errors[key] = 'tooLong'
  }
  const range = (key, min, max) => {
    if (p[key] != null && !(p[key] >= min && p[key] <= max)) errors[key] = 'range'
  }
  if ('name' in p && !p.name?.trim()) errors.name = 'required'
  tooLong('name', 60)
  if ('username' in p && !/^[a-z0-9_.]{3,30}$/.test(p.username)) errors.username = 'format'
  tooLong('bio', 300)
  tooLong('location', 100)
  range('heightCm', 50, 272)
  range('weightKg', 20, 400)
  return errors
}
