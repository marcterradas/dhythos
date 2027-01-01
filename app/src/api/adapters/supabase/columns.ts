// App field → database column, one map per table. Types only, no imports at run time: api/tests/columns.test.js
// loads this file and checks every column against the real migrations.
import type { Exercise, Goal, JournalEntry, PostInput, User } from 'shared/types'
import type { StoredRoutine } from '@/api/ports'

type Columns<T> = Record<keyof T & string, string>

export const JOURNAL: Columns<JournalEntry> = {
  id: 'id',
  date: 'date',
  sport: 'sport',
  title: 'title',
  durationMin: 'duration_min',
  distanceKm: 'distance_km',
  volumeKg: 'volume_kg',
  mood: 'mood',
  rpe: 'rpe',
  notes: 'notes',
  source: 'source',
  gps: 'gps',
  elapsedSec: 'elapsed_sec',
  video: 'video_path',
  templateId: 'template_id',
  startedAt: 'started_at',
  endedAt: 'ended_at',
  exercises: 'exercises',
  satisfaction: 'satisfaction',
}

export const GOAL: Columns<Omit<Goal, 'id'>> = {
  type: 'type',
  target: 'target',
  exercise: 'exercise',
  startDate: 'start_date',
}

/** Without `id` and `createdAt`: the database sets them. */
export const ROUTINE: Columns<Omit<StoredRoutine, 'id' | 'createdAt'>> = {
  title: 'title',
  sport: 'sport',
  notes: 'notes',
  durationMin: 'duration_min',
  exercises: 'exercises',
  from: 'copied_from',
  sourceId: 'source_id',
}

export const EXERCISE: Columns<Omit<Exercise, 'id' | 'image' | 'favorite'>> = {
  name: 'name',
  sport: 'sport',
  mode: 'mode',
  muscle: 'muscle',
  equipment: 'equipment',
  bodyPart: 'body_part',
  secondary: 'secondary',
  steps: 'steps',
  synonyms: 'synonyms',
  source: 'source',
}

/** What the author writes; the rest (who, when, likes) the database sets. */
export const POST: Columns<Omit<PostInput, 'photos' | 'video'>> = {
  sport: 'sport',
  title: 'title',
  text: 'text',
  stats: 'stats',
  exercises: 'exercises',
}

export const PROFILE: Columns<
  Pick<User, 'name' | 'username' | 'avatar' | 'bio' | 'location' | 'primarySport' | 'pinnedAchievements' | 'isPrivate'>
> = {
  name: 'name',
  username: 'username',
  avatar: 'avatar',
  bio: 'bio',
  location: 'location',
  primarySport: 'primary_sport',
  pinnedAchievements: 'pinned_achievements',
  isPrivate: 'is_private',
}

export const PROFILE_PRIVATE: Columns<Pick<User, 'birthDate' | 'sex' | 'heightCm' | 'weightKg'>> = {
  birthDate: 'birth_date',
  sex: 'sex',
  heightCm: 'height_cm',
  weightKg: 'weight_kg',
}

type Row = Record<string, any>

/** Only the fields that have a column. A field set to undefined empties its column. */
export const toRow = (columns: Record<string, string>, value: Row): Row =>
  Object.fromEntries(
    Object.keys(value)
      .filter(k => k in columns)
      .map(k => [columns[k], value[k] ?? null]),
  )

/** Empty columns are left out: the app's optional fields are undefined, never null. */
export const fromRow = (columns: Record<string, string>, row: Row): Row =>
  Object.fromEntries(
    Object.entries(columns)
      .filter(([, column]) => row[column] != null)
      .map(([k, column]) => [k, row[column]]),
  )
