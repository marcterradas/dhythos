// Runs the real migrations on an in-process Postgres (PGlite) and checks who can do what.
// Only Supabase's own pieces are faked: the roles, auth.users, auth.uid() and the storage tables.
import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

const ANA = '00000000-0000-0000-0000-00000000000a'
const BEN = '00000000-0000-0000-0000-00000000000b'
const CAT = '00000000-0000-0000-0000-00000000000c'
const migrations = new URL('../supabase/migrations/', import.meta.url)
const db = new PGlite()

/** Runs one statement as a signed-in user (null = signed out), like a request to the API. */
const as = (user, sql, params) =>
  db.transaction(async tx => {
    await tx.query(`select set_config('test.uid', $1, true)`, [user ?? ''])
    await tx.exec(`set local role ${user ? 'authenticated' : 'anon'}`)
    return (await tx.query(sql, params)).rows
  })
const denied = promise => assert.rejects(promise, /permission denied|row-level security/)
const count = async (user, table) => (await as(user, `select count(*)::int n from public.${table}`))[0].n

before(async () => {
  // Same generous defaults an older Supabase project has, so the tests prove the migrations close them.
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets, name text);
    alter table storage.objects enable row level security;
    create function storage.foldername(name text) returns text[] language sql immutable as
      $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
    grant usage on schema storage to authenticated;
    grant select, insert, update, delete on storage.objects to authenticated;
    grant usage on schema auth, public to anon, authenticated, service_role;
    grant execute on function auth.uid() to public;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  `)
  for (const f of readdirSync(migrations).sort()) await db.exec(readFileSync(new URL(f, migrations), 'utf8'))
  await db.query(
    `insert into auth.users values ($1, '{"name":"Ana"}'), ($2, '{"name":"  "}'), ($3, jsonb_build_object('name', repeat('x', 200)))`,
    [ANA, BEN, CAT],
  )
})

test('every table has RLS, and signed-out visitors have no access to anything', async () => {
  const { rows } = await db.query(`
    select c.relname, c.relkind, c.relrowsecurity rls,
      has_table_privilege('anon', c.oid, 'select, insert, update, delete, truncate') anon,
      has_table_privilege('authenticated', c.oid, 'truncate') truncate
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v')`)
  assert.ok(rows.length > 20)
  for (const r of rows) {
    assert.ok(r.rls || r.relkind === 'v', `${r.relname} has no RLS`)
    assert.ok(!r.anon && !r.truncate, `${r.relname} is too open`)
  }
  await denied(as(null, 'select * from public.profiles'))
  await denied(as(null, `select public.publish_marks('[]')`))
  await denied(as(null, 'select public.start_conversation($1)', [ANA]))
})

test('a new account gets a profile, with a usable name and a random handle', async () => {
  const rows = await as(ANA, 'select id, name, username from public.profiles order by id')
  assert.deepEqual(
    rows.map(r => r.name),
    ['Ana', 'Athlete', 'x'.repeat(60)],
  )
  assert.match(rows[0].username, /^user_[0-9a-f]{12}$/)
})

test('private data stays private', async () => {
  await as(ANA, 'update public.profile_private set weight_kg = 62')
  await as(
    ANA,
    `insert into public.journal_entries (id, date, sport, title, notes) values ('w1', '2026-12-01', 'strength', 'Legs', 'secret')`,
  )
  await as(ANA, `insert into public.goals (type, target, start_date) values ('weekly', 3, '2026-12-01')`)
  await as(
    ANA,
    `insert into public.routines (title, sport, duration_min, exercises) values ('Mine', 'strength', 60, '[]')`,
  )
  await as(ANA, `insert into public.plans default values`)
  await as(ANA, `insert into public.competitors (division, bodyweight_kg) values ('Female', 62)`)
  for (const t of ['journal_entries', 'goals', 'routines', 'plans', 'competitors']) {
    assert.equal(await count(ANA, t), 1, t)
    assert.equal(await count(BEN, t), 0, t)
  }
  assert.equal(await count(BEN, 'profile_private'), 1)
  assert.equal((await as(BEN, 'select weight_kg from public.profile_private'))[0].weight_kg, null)
})

test("nobody can write someone else's rows", async () => {
  await as(BEN, `update public.journal_entries set title = 'hacked'`)
  await as(BEN, 'delete from public.journal_entries')
  await as(BEN, `update public.profiles set name = 'hacked' where id = $1`, [ANA])
  assert.equal((await as(ANA, 'select title from public.journal_entries'))[0].title, 'Legs')
  assert.equal((await as(ANA, 'select name from public.profiles where id = $1', [ANA]))[0].name, 'Ana')
  await denied(
    as(BEN, `insert into public.journal_entries (user_id, date, sport, title) values ($1, '2026-12-01', 'yoga', 'x')`, [
      ANA,
    ]),
  )
  await denied(as(BEN, `insert into public.notifications (user_id, type) values ($1, 'like')`, [ANA]))
  await denied(as(BEN, 'insert into public.follows (follower_id, followed_id) values ($1, $2)', [CAT, ANA]))
})

test('everyone reads the exercise catalogue, nobody changes it; favorites are personal', async () => {
  assert.equal(await count(ANA, 'exercises'), 22)
  await denied(as(ANA, `insert into public.exercises (name, sport, mode) values ('Mine', 'strength', 'loaded')`))
  await denied(as(ANA, `update public.exercises set name = 'x'`))
  await denied(as(ANA, 'delete from public.exercises'))
  await as(
    ANA,
    `insert into public.exercise_favorites (exercise_id) select id from public.exercises where name = 'Squat'`,
  )
  assert.equal(await count(ANA, 'exercise_favorites'), 1)
  assert.equal(await count(BEN, 'exercise_favorites'), 0)
})

test('two people can use the same workout id, one person cannot', async () => {
  const sql = `insert into public.journal_entries (id, date, sport, title) values ('w1', '2026-12-02', 'yoga', 'Flow')`
  await as(BEN, sql)
  await assert.rejects(as(BEN, sql), /duplicate key/)
})

test('likes, comments and follows notify the other person once, never yourself', async () => {
  const [post] = await as(ANA, `insert into public.posts (sport, title) values ('strength', 'Leg day') returning id`)
  const like = user => as(user, 'insert into public.post_kudos (post_id) values ($1)', [post.id])
  await like(ANA)
  await like(BEN)
  await assert.rejects(like(BEN), /duplicate key/)
  await as(BEN, 'delete from public.post_kudos where user_id = $1', [BEN])
  await like(BEN)
  await as(BEN, `insert into public.post_comments (post_id, text) values ($1, 'Nice')`, [post.id])
  await as(BEN, 'insert into public.follows (followed_id) values ($1)', [ANA])
  const got = await as(ANA, 'select type, content, actor_id from public.notifications order by type')
  assert.deepEqual(got, [
    { type: 'comment', content: 'Nice', actor_id: BEN },
    { type: 'follow', content: null, actor_id: BEN },
    { type: 'like', content: 'Leg day', actor_id: BEN },
  ])
  assert.equal(await count(BEN, 'notifications'), 0)
  await as(ANA, 'update public.notifications set read = true')
  await denied(as(ANA, `update public.notifications set content = 'x'`))
})

test('a list of posts: totals, what I did, and the feed only has mine and those I follow', async () => {
  // Ben follows Ana, liked her post and commented. Cat follows nobody.
  const seen = user => as(user, 'select p.kudos::int, p.kudoed, p.reported, p.in_feed from public.posts p')
  const post = { kudos: 2, kudoed: true, reported: false, in_feed: true }
  assert.deepEqual(await seen(ANA), [post])
  assert.deepEqual(await seen(BEN), [post])
  assert.deepEqual(await seen(CAT), [{ ...post, kudoed: false, in_feed: false }])
  await denied(as(null, 'select p.kudos from public.posts p'))
})

test('a comment is deleted by its author or the owner of the post, with its notification; a post by its owner', async () => {
  const [{ id }] = await as(ANA, `insert into public.posts (sport, title) values ('yoga', 'Flow') returning id`)
  const say = text =>
    as(BEN, 'insert into public.post_comments (post_id, text) values ($1, $2) returning id', [id, text])
  const quoted = async () =>
    (await as(ANA, 'select content from public.notifications where post_id = $1 order by content', [id])).map(
      n => n.content,
    )
  const remove = (user, table, row) => as(user, `delete from public.${table} where id = $1 returning id`, [row.id])
  const [one] = await say('One')
  const [two] = await say('Two')
  assert.deepEqual(await remove(CAT, 'post_comments', one), [])
  assert.deepEqual(await quoted(), ['One', 'Two'])
  assert.equal((await remove(BEN, 'post_comments', one)).length, 1)
  assert.deepEqual(await quoted(), ['Two'])
  assert.equal((await remove(ANA, 'post_comments', two)).length, 1)
  assert.deepEqual(await quoted(), [])
  assert.deepEqual(await remove(BEN, 'posts', { id }), [])
  assert.equal((await remove(ANA, 'posts', { id })).length, 1)
})

test('photos: only in my folder, and seen by whoever sees the post that shows them', async () => {
  const add = (user, bucket, name) =>
    as(user, 'insert into storage.objects (bucket_id, name) values ($1, $2)', [bucket, name])
  const seen = async user =>
    (await as(user, `select name from storage.objects where bucket_id = 'post-photos' order by name`)).map(o => o.name)
  const setPrivate = on => as(ANA, 'update public.profiles set is_private = $2 where id = $1', [ANA, on])
  const [one, two] = [`${ANA}/1.jpg`, `${ANA}/2.jpg`]
  const share = (user, path) =>
    as(user, `insert into public.posts (sport, title, media) values ('yoga', 'Photo', $1) returning id`, [
      JSON.stringify([{ type: 'image', path }]),
    ])

  await add(ANA, 'avatars', one)
  await add(ANA, 'post-photos', one)
  await add(ANA, 'post-photos', two)
  await denied(add(BEN, 'post-photos', `${ANA}/3.jpg`))
  await denied(add(BEN, 'avatars', `${ANA}/3.jpg`))
  await denied(add(BEN, 'post-photos', 'loose.jpg'))
  assert.deepEqual(await seen(ANA), [one, two])
  assert.deepEqual(await seen(BEN), []) // not published yet

  const [post] = await share(ANA, one)
  const [thief] = await share(CAT, two) // naming Ana's file in Cat's post opens nothing
  assert.deepEqual(await seen(BEN), [one])
  assert.deepEqual(await seen(CAT), [one])
  await setPrivate(true)
  assert.deepEqual(await seen(BEN), [one]) // follows Ana
  assert.deepEqual(await seen(CAT), [])
  await setPrivate(false)

  await as(BEN, 'delete from storage.objects')
  assert.deepEqual(await seen(ANA), [one, two])
  await as(ANA, 'delete from public.posts where id = $1', [post.id])
  assert.deepEqual(await seen(BEN), [])
  await as(CAT, 'delete from public.posts where id = $1', [thief.id])
  await as(ANA, 'delete from storage.objects')
  assert.deepEqual(await seen(ANA), [])
})

test('workout videos: only in my folder, private until a post of mine shows them', async () => {
  const path = `${ANA}/1.mp4`
  const add = (user, name) =>
    as(user, `insert into storage.objects (bucket_id, name) values ('workout-videos', $1)`, [name])
  const seen = async user =>
    (await as(user, `select name from storage.objects where bucket_id = 'workout-videos'`)).map(o => o.name)
  const share = user =>
    as(user, `insert into public.posts (sport, title, media) values ('strength', 'PR', $1) returning id`, [
      JSON.stringify([{ type: 'video', path }]),
    ])
  const attach = user => as(user, 'update public.journal_entries set video_path = $1', [path])

  await add(ANA, path)
  await denied(add(BEN, `${ANA}/2.mp4`))
  await denied(as(null, 'select * from storage.objects'))
  await attach(ANA)
  await assert.rejects(attach(BEN), /check constraint/) // someone else's video is no proof of mine
  assert.deepEqual(await seen(BEN), [])
  const [thief] = await share(BEN)
  assert.deepEqual(await seen(BEN), [])
  const [post] = await share(ANA)
  assert.deepEqual(await seen(CAT), [path])
  await as(ANA, 'update public.profiles set is_private = true where id = $1', [ANA])
  assert.deepEqual(await seen(CAT), [])
  assert.deepEqual(await seen(BEN), [path]) // follows Ana
  await as(ANA, 'update public.profiles set is_private = false where id = $1', [ANA])
  await as(BEN, 'delete from storage.objects')
  assert.deepEqual(await seen(ANA), [path])

  await as(ANA, 'delete from public.posts where id = $1', [post.id])
  await as(BEN, 'delete from public.posts where id = $1', [thief.id])
  await as(ANA, 'delete from storage.objects')
  await as(ANA, 'update public.journal_entries set video_path = null')
})

test('a private profile: only accepted followers see posts, and only its owner accepts them', async () => {
  // So far Ben follows Ana. Cat is a stranger.
  const seenBy = async user =>
    [await count(user, 'posts'), await count(user, 'post_kudos'), await count(user, 'post_comments')].join()
  const all = await seenBy(ANA)
  assert.equal(await seenBy(CAT), all)
  await as(ANA, 'update public.profiles set is_private = true where id = $1', [ANA])
  assert.equal(await seenBy(BEN), all)
  assert.equal(await seenBy(CAT), '0,0,0')
  assert.equal(await count(CAT, 'profiles'), 3) // the card stays visible
  const { rows } = await db.query('select id from public.posts limit 1')
  await denied(as(CAT, 'insert into public.post_kudos (post_id) values ($1)', [rows[0].id]))
  await denied(as(CAT, `insert into public.post_comments (post_id, text) values ($1, 'Hi')`, [rows[0].id]))

  const ask = () => as(CAT, 'insert into public.follows (followed_id) values ($1)', [ANA])
  const about = (user, actor) =>
    as(user, 'select type from public.notifications where actor_id = $1', [actor]).then(r => r.map(n => n.type).join())
  const cats = `follower_id = '${CAT}' and followed_id = '${ANA}'`
  await denied(as(CAT, 'insert into public.follows (followed_id, accepted) values ($1, true)', [ANA]))
  await ask()
  assert.equal(await about(ANA, CAT), 'request')
  await as(CAT, 'update public.follows set accepted = true') // not Cat's to answer: changes nothing
  assert.equal(await seenBy(CAT), '0,0,0')
  await assert.rejects(as(ANA, 'select public.start_conversation($1)', [CAT]), /do not follow/)
  assert.equal((await as(BEN, `select * from public.follows where ${cats}`)).length, 0)

  // Taken back, asked again, accepted, removed.
  await as(CAT, `delete from public.follows where ${cats}`)
  assert.equal(await about(ANA, CAT), '')
  await ask()
  await as(ANA, `update public.follows set accepted = true where ${cats}`)
  assert.equal(await seenBy(CAT), all)
  assert.equal(await about(ANA, CAT), '')
  assert.equal(await about(CAT, ANA), 'accept')
  await as(ANA, `delete from public.follows where ${cats}`)
  assert.equal(await seenBy(CAT), '0,0,0')

  // Opening the profile accepts whoever is waiting.
  await ask()
  const totals = `select p.followers::int, p.following::int from public.profiles p where p.id = $1`
  assert.deepEqual(await as(BEN, totals, [ANA]), [{ followers: 1, following: 0 }])
  await as(ANA, 'update public.profiles set is_private = false where id = $1', [ANA])
  assert.deepEqual(await as(BEN, totals, [ANA]), [{ followers: 2, following: 0 }])
  await as(CAT, `delete from public.follows where ${cats}`)
})

test("suggestions leave out me and the people I follow; nobody touches someone else's follows", async () => {
  const names = async user => (await as(user, 'select id from public.suggested_athletes()')).map(r => r.id).sort()
  assert.deepEqual(await names(BEN), [CAT])
  assert.deepEqual(await names(ANA), [BEN, CAT])
  assert.equal(await count(CAT, 'follows'), 0)
  await as(CAT, 'delete from public.follows')
  assert.equal(await count(BEN, 'follows'), 1)
})

test('a report is only seen by its author, and never on your own post', async () => {
  const [post] = await as(ANA, 'select id from public.posts')
  await as(BEN, 'insert into public.post_reports (post_id) values ($1)', [post.id])
  assert.equal(await count(BEN, 'post_reports'), 1)
  assert.equal(await count(ANA, 'post_reports'), 0)
  await denied(as(ANA, 'insert into public.post_reports (post_id) values ($1)', [post.id]))
})

test('ratings and saves are public as totals only', async () => {
  const [r] = await as(
    ANA,
    `insert into public.public_routines (title, sport, duration_min, exercises) values ('Push', 'strength', 60, '[]') returning id`,
  )
  await as(BEN, 'insert into public.routine_ratings (routine_id, stars) values ($1, 5)', [r.id])
  await as(CAT, 'insert into public.routine_ratings (routine_id, stars) values ($1, 4)', [r.id])
  await as(
    BEN,
    `insert into public.routines (title, sport, duration_min, exercises, source_id) values ('Push', 'strength', 60, '[]', $1)`,
    [r.id],
  )
  const [seen] = await as(
    BEN,
    'select rating::float, ratings::int, saves::int, my_rating from public.public_routines_seen',
  )
  assert.deepEqual(seen, { rating: 4.5, ratings: 2, saves: 1, my_rating: 5 })
  assert.equal(await count(BEN, 'routine_ratings'), 1)
  assert.equal(await count(ANA, 'routine_ratings'), 0)
})

test('marks: only my own entries with a video, and leaving Rankeds removes them', async () => {
  const publish = (user, entryId) =>
    as(user, 'select public.publish_marks($1)', [
      JSON.stringify([{ entryId, eventId: 'squat', category: 57, value: 100 }]),
    ])
  await publish(ANA, 'w1')
  assert.equal(await count(BEN, 'marks'), 0) // no video yet
  await as(ANA, 'update public.journal_entries set video = true') // the old yes/no proves nothing
  await publish(ANA, 'w1')
  assert.equal(await count(BEN, 'marks'), 0)
  await as(ANA, 'update public.journal_entries set video_path = $1', [`${ANA}/1.mp4`])
  await publish(ANA, 'w1')
  await publish(ANA, 'w1')
  const marks = await as(BEN, 'select * from public.marks')
  assert.equal(marks.length, 1)
  assert.equal(marks[0].user_id, ANA)
  assert.ok(!('entry_id' in marks[0]) && !('bodyweight_kg' in marks[0]))
  await publish(BEN, 'w1') // Ben isn't competing
  await denied(
    as(
      BEN,
      `insert into public.marks (user_id, event_id, division, value, date) values ($1, 'squat', 'Male', 999, '2026-12-01')`,
      [BEN],
    ),
  )
  assert.equal(await count(BEN, 'marks'), 1)
  await as(ANA, 'delete from public.competitors')
  assert.equal(await count(BEN, 'marks'), 0)
})

test('chat: only members read and write, and only followers can be written to', async () => {
  await assert.rejects(as(BEN, 'select public.start_conversation($1)', [ANA]), /do not follow/)
  const start = () => as(ANA, 'select public.start_conversation($1) id', [BEN]) // Ben follows Ana
  const [{ id }] = await start()
  assert.equal((await start())[0].id, id)
  assert.equal((await as(BEN, 'select public.start_conversation($1) id', [ANA]))[0].id, id)
  const say = user => as(user, `insert into public.messages (conversation_id, text) values ($1, 'Hi')`, [id])
  await say(ANA)
  await say(BEN)
  await denied(say(CAT))
  assert.equal(await count(BEN, 'messages'), 2)
  for (const t of ['conversations', 'conversation_members', 'messages']) assert.equal(await count(CAT, t), 0, t)
})

test('deleting the account deletes everything it owns', async () => {
  await db.query('delete from auth.users where id = $1', [ANA])
  for (const t of ['journal_entries', 'posts', 'routines', 'notifications', 'messages', 'follows']) {
    const col = { messages: 'sender_id', follows: 'followed_id' }[t] ?? 'user_id'
    const { rows } = await db.query(`select count(*)::int n from public.${t} where ${col} = $1`, [ANA])
    assert.equal(rows[0].n, 0, t)
  }
})
