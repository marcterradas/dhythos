import { test } from 'node:test'
import assert from 'node:assert/strict'
import { friendsMarks } from 'shared/domain/rankeds'

const entry = (id, date, extra = {}) => ({
  id,
  athlete: { id: `a-${id}`, name: id, username: id, avatar: null },
  followed: true,
  me: false,
  region: null,
  eventId: 'run-5k',
  division: 'Male',
  category: null,
  value: 1500,
  date,
  ...extra,
})

test('friendsMarks keeps followed athletes only, newest first, with event and tier', () => {
  const rows = friendsMarks(
    [
      entry('old', '2026-01-01'),
      entry('new', '2026-03-01'),
      entry('stranger', '2026-04-01', { followed: false }),
      entry('me', '2026-05-01', { me: true }),
    ],
    5,
  )
  assert.deepEqual(
    rows.map(r => r.id),
    ['new', 'old'],
  )
  assert.equal(rows[0].event.id, 'run-5k')
  assert.ok(rows[0].tier.id)
})

test('friendsMarks stops at n', () => {
  assert.equal(friendsMarks([entry('a', '2026-01-01'), entry('b', '2026-01-02')], 1).length, 1)
})
