// The athlete's own training: journal, goals, routines and weekly plan. Row Level Security limits every query to the
// signed-in user, so no query filters by user here.
import type { Goal, JournalEntry, Plan } from 'shared/types'
import type { GoalRepo, JournalRepo, PlanRepo, RoutineRepo, StoredRoutine } from '@/api/ports'
import { ymd } from 'shared/domain/dates'
import { GOAL, JOURNAL, ROUTINE, fromRow, toRow } from '@/api/adapters/supabase/columns'
import { discard, signedUrls, uploadVideo } from '@/api/adapters/supabase/files'
import { byId, run, storedUserId, supabase } from '@/api/adapters/supabase/client'

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i
/** Ids of the example data (drafts started before the database, public routines) aren't database ids: dropped. */
const uuidOrNull = (id?: string | null) => (id && UUID.test(id) ? id : null)
const instant = (ms?: number) => (ms == null ? null : new Date(ms).toISOString())

// --- Journal ---
/** Rows per request: the API never returns more. */
const PAGE = 1000

function entryRow(entry: Partial<JournalEntry>) {
  const row = toRow(JOURNAL, entry)
  if ('templateId' in entry) row.template_id = uuidOrNull(entry.templateId)
  if ('startedAt' in entry) row.started_at = instant(entry.startedAt)
  if ('endedAt' in entry) row.ended_at = instant(entry.endedAt)
  return row
}
function entryOf(row: any) {
  const entry = fromRow(JOURNAL, row)
  for (const k of ['startedAt', 'endedAt']) if (entry[k]) entry[k] = Date.parse(entry[k])
  return entry as JournalEntry
}

export const journal: JournalRepo = {
  // ponytail: the whole history on every read. Upgrade: keep it on the device and ask only for what changed.
  async list() {
    const all: JournalEntry[] = []
    for (;;) {
      const page: any[] = await run(
        supabase
          .from('journal_entries')
          .select()
          .order('date', { ascending: false })
          .order('created_at', { ascending: false })
          .order('id')
          .range(all.length, all.length + PAGE - 1),
      )
      all.push(...page.map(entryOf))
      if (page.length < PAGE) return all
    }
  },
  async get(id) {
    const row = await byId('journal_entries', id)
    return row && entryOf(row)
  },
  async insert(entry) {
    const row = { ...entryRow(entry), user_id: storedUserId() }
    const saved = await run(
      supabase
        .from('journal_entries')
        .upsert(row, { onConflict: 'user_id,id', ignoreDuplicates: true })
        .select()
        .maybeSingle(),
    )
    // Nothing back = already stored.
    return saved ? entryOf(saved) : (await journal.get(entry.id!))!
  },
  update: async (id, patch) =>
    entryOf(await run(supabase.from('journal_entries').update(entryRow(patch)).eq('id', id).select().single())),
  async remove(id) {
    const gone = await run(supabase.from('journal_entries').delete().eq('id', id).select('video_path'))
    await discard(
      'workout-videos',
      gone.flatMap((row: any) => row.video_path ?? []),
    )
  },
  async setVideo(id, video) {
    const old = (await journal.get(id))?.video
    const path = video ? await uploadVideo(video) : undefined
    let entry
    try {
      entry = await journal.update(id, { video: path })
    } catch (e) {
      if (path) await discard('workout-videos', [path])
      throw e
    }
    if (old) await discard('workout-videos', [old])
    return entry
  },
  videoUrl: async path => (await signedUrls('workout-videos', [path]))[path] ?? null,
}

// --- Goals ---
const goalOf = (row: any) => ({ id: row.id, ...fromRow(GOAL, row) }) as Goal

export const goals: GoalRepo = {
  list: async () => (await run(supabase.from('goals').select())).map(goalOf),
  insert: async goal => goalOf(await run(supabase.from('goals').insert(toRow(GOAL, goal)).select().single())),
  replace: async goal =>
    goalOf(
      await run(
        supabase
          .from('goals')
          .update({ exercise: null, ...toRow(GOAL, goal) })
          .eq('id', goal.id)
          .select()
          .single(),
      ),
    ),
  async remove(id) {
    await run(supabase.from('goals').delete().eq('id', id))
  },
}

// --- Routines ---
function routineRow(routine: Partial<StoredRoutine>) {
  const row = toRow(ROUTINE, routine)
  if ('sourceId' in routine) row.source_id = uuidOrNull(routine.sourceId)
  return row
}
const routineOf = (row: any) =>
  ({
    id: row.id,
    createdAt: ymd(new Date(row.created_at)),
    from: null,
    sourceId: null,
    ...fromRow(ROUTINE, row),
  }) as StoredRoutine

export const routines: RoutineRepo = {
  list: async () =>
    (await run(supabase.from('routines').select().order('created_at', { ascending: false }))).map(routineOf),
  async get(id) {
    const row = uuidOrNull(id) && (await byId('routines', id))
    return row ? routineOf(row) : null
  },
  insert: async routine =>
    routineOf(await run(supabase.from('routines').insert(routineRow(routine)).select().single())),
  update: async (id, patch) =>
    routineOf(await run(supabase.from('routines').update(routineRow(patch)).eq('id', id).select().single())),
  async remove(id) {
    await run(supabase.from('routines').delete().eq('id', id))
  },
}

// --- Weekly plan ---
export const plan: PlanRepo = {
  /** No row until the first change: an empty plan. */
  async get() {
    const row = await run(supabase.from('plans').select('rules, exceptions').maybeSingle())
    return (row ?? { rules: [], exceptions: [] }) as Plan
  },
  save: async ({ rules, exceptions }) =>
    (await run(
      supabase
        .from('plans')
        .upsert({ user_id: storedUserId(), rules, exceptions })
        .select('rules, exceptions')
        .single(),
    )) as Plan,
}
