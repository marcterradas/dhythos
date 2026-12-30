import { test } from 'node:test'
import assert from 'node:assert/strict'
import { COMMENT_MAX, POST_PHOTOS_MAX, postFromEntry, validateComment, validatePost } from 'shared/domain/posts'

test('a comment needs text and has a limit', () => {
  assert.equal(validateComment('  '), 'required')
  assert.equal(validateComment('x'.repeat(COMMENT_MAX + 1)), 'tooLong')
  assert.equal(validateComment(' Nice! '), null)
})

test('a post needs a title, the text is optional', () => {
  assert.deepEqual(validatePost({ title: ' ' }), { title: 'required' })
  assert.deepEqual(validatePost({ title: 'Leg day' }), {})
})

test('a post has a limit of photos', () => {
  const photos = Array(POST_PHOTOS_MAX).fill({})
  assert.deepEqual(validatePost({ title: 'Leg day', photos }), {})
  assert.deepEqual(validatePost({ title: 'Leg day', photos: [...photos, {}] }), { photos: 'tooMany' })
})

test('a shared workout carries its totals and exercises, never what is private', () => {
  const set = (reps, kg, type = 'working') => ({ type, reps, externalLoadKg: kg, completed: true, note: 'secret' })
  const post = postFromEntry({
    id: 'w1',
    date: '2026-12-01',
    sport: 'strength',
    title: ' Push ',
    durationMin: 50,
    volumeKg: 1220,
    notes: 'secret',
    mood: 'tired',
    rpe: 9,
    satisfaction: 1,
    exercises: [
      { name: 'Bench', mode: 'loaded', note: 'secret', sets: [set(12, 40, 'warmup'), set(8, 90), set(5, 100)] },
      { name: 'Dips', mode: 'bodyweight', sets: [set(10, null, 'warmup')] },
    ],
  })
  assert.deepEqual(post, {
    sport: 'strength',
    title: 'Push',
    stats: { durationMin: 50, volumeKg: 1220 },
    exercises: [{ name: 'Bench', sets: 2, reps: '5-8', weightKg: 100 }],
  })
})
