import { test } from 'node:test'
import assert from 'node:assert/strict'
import { profileFromForm, validateProfile } from 'shared/domain/profile'

const blank = { name: 'Ana', username: 'ana_1', bio: '', location: '', sex: '', heightCm: '', weightKg: '' }

test('the profile form cleans up what people type', () => {
  const p = profileFromForm({ ...blank, username: ' @Ana.Fit ', weightKg: '74,5' })
  assert.equal(p.username, 'ana.fit')
  assert.equal(p.weightKg, 74.5)
  assert.equal(p.heightCm, null)
  assert.equal(p.sex, 'unset')
  assert.deepEqual(validateProfile(p), {})
})

test('validateProfile rejects what the database would', () => {
  const bad = {
    name: ' ',
    username: 'año',
    bio: 'x'.repeat(301),
    location: 'x'.repeat(101),
    heightCm: 17,
    weightKg: NaN,
  }
  assert.deepEqual(validateProfile(bad), {
    name: 'required',
    username: 'format',
    bio: 'tooLong',
    location: 'tooLong',
    heightCm: 'range',
    weightKg: 'range',
  })
  assert.deepEqual(validateProfile({ pinnedAchievements: ['run'] }), {})
})
