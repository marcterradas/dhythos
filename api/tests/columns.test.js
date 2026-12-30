// The app's column names (app/src/api/adapters/supabase/columns.ts) against the migrations: a typo or a renamed column
// fails here, not on someone's phone. Read from the SQL, so it needs no database.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import {
  EXERCISE,
  GOAL,
  JOURNAL,
  POST,
  PROFILE,
  PROFILE_PRIVATE,
  ROUTINE,
  fromRow,
  toRow,
} from '../../app/src/api/adapters/supabase/columns.ts'

const migrations = new URL('../supabase/migrations/', import.meta.url)
const sql = readdirSync(migrations)
  .map(f => readFileSync(new URL(f, migrations), 'utf8'))
  .join('\n')
// ponytail: knows `create table` and `add column`. Once a migration renames or drops a column, read that too.
const columnsOf = table => [
  ...[
    ...sql.match(new RegExp(`create table public\\.${table} \\(([\\s\\S]*?)\\n\\);`))[1].matchAll(/^ {2}([a-z_]+) /gm),
  ].map(m => m[1]),
  ...[...sql.matchAll(new RegExp(`alter table public\\.${table} add column ([a-z_]+)`, 'g'))].map(m => m[1]),
]

const TABLES = {
  journal_entries: JOURNAL,
  goals: GOAL,
  routines: ROUTINE,
  exercises: EXERCISE,
  posts: POST,
  profiles: PROFILE,
  profile_private: PROFILE_PRIVATE,
}

for (const [table, columns] of Object.entries(TABLES))
  test(`${table}: every column the app uses exists`, () => {
    const known = columnsOf(table)
    for (const c of Object.values(columns)) assert.ok(known.includes(c), `${table}.${c}`)
  })

test('rows: undefined empties a column, empty columns are left out, unknown fields never reach the database', () => {
  assert.deepEqual(toRow(JOURNAL, { volumeKg: undefined, title: 'Push', stats: 1 }), {
    volume_kg: null,
    title: 'Push',
  })
  assert.deepEqual(fromRow(JOURNAL, { title: 'Push', volume_kg: null }), { title: 'Push' })
})
