import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PIN_MAX, highlightsOf, togglePin } from 'shared/domain/achievements'

test('togglePin adds, removes and stops at the max', () => {
  assert.deepEqual(togglePin([], 'a'), ['a'])
  assert.deepEqual(togglePin(['a', 'b'], 'a'), ['b'])
  const full = ['a', 'b', 'c']
  assert.equal(full.length, PIN_MAX)
  assert.equal(togglePin(full, 'd'), full)
})

test('highlightsOf keeps pin order, skips unearned pins, falls back to hardest earned', () => {
  const list = [
    { id: 'a', earned: true, level: 1, progress: 0.1 },
    { id: 'b', earned: true, level: 3, progress: 0.5 },
    { id: 'c', earned: false, level: 0, progress: 0.9 },
    { id: 'd', earned: true, level: 2, progress: 0 },
    { id: 'e', earned: true, level: 1, progress: 0.8 },
  ]
  const ids = xs => xs.map(x => x.id)
  assert.deepEqual(ids(highlightsOf(list, ['a', 'c', 'd'])), ['a', 'd'])
  assert.deepEqual(ids(highlightsOf(list, [])), ['b', 'd', 'e'])
  assert.deepEqual(ids(highlightsOf(list, ['c'])), ['b', 'd', 'e'])
})
