import { test } from 'node:test'
import assert from 'node:assert/strict'
import { achievementStats } from 'shared/domain/achievements'
import { parseYmd, since } from 'shared/domain/dates'
import { streakDays } from 'shared/domain/journal'

const on = (...dates) => dates.map(date => ({ date }))

test('streakDays counts days in a row, ending today or yesterday', () => {
  const today = parseYmd('2026-03-02')
  assert.equal(streakDays([], today), 0)
  assert.equal(streakDays(on('2026-03-02', '2026-03-01', '2026-03-01', '2026-02-28', '2026-02-26'), today), 3)
  assert.equal(streakDays(on('2026-03-01', '2026-02-28'), today), 2)
  assert.equal(streakDays(on('2026-02-28'), today), 0)
})

test('since picks the largest whole unit and never goes negative', () => {
  const now = Date.parse('2026-03-02T12:00:00Z')
  assert.deepEqual(since('2026-03-02T12:00:30Z', now), { unit: 'now', n: 0 })
  assert.deepEqual(since('2026-03-02T11:01:00Z', now), { unit: 'min', n: 59 })
  assert.deepEqual(since('2026-03-02T11:00:00Z', now), { unit: 'hour', n: 1 })
  assert.deepEqual(since('2026-03-01T12:00:00Z', now), { unit: 'day', n: 1 })
})

test('achievement stats come from the journal, warm-ups and unfinished sets left out', () => {
  const set = (externalLoadKg, reps, extra) => ({ type: 'working', completed: true, externalLoadKg, reps, ...extra })
  const entries = [
    {
      date: '2026-03-02',
      sport: 'strength',
      exercises: [
        {
          name: 'Bench Press',
          mode: 'loaded',
          sets: [set(100, 5), set(60, 5, { type: 'warmup' }), set(120, 1, { completed: false })],
        },
      ],
    },
  ]
  const s = achievementStats({
    user: { stats: { followers: 3, following: 0 }, weightKg: 70 },
    entries,
    today: parseYmd('2026-03-02'),
  })
  assert.equal(s.workouts, 1)
  assert.equal(s.streakDays, 1)
  assert.deepEqual(s.sets, [{ exercise: 'Bench Press', weightKg: 100, reps: 5 }])
})
