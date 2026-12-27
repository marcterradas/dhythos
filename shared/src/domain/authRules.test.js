import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateAuth } from 'shared/domain/authRules'

const good = { name: 'Ana', email: 'ana@mail.com', password: 'longenough', confirm: 'longenough' }

test('every mode accepts a complete form', () => {
  for (const mode of ['login', 'signup', 'forgot', 'reset']) assert.deepEqual(validateAuth(mode, good), {}, mode)
})

test('each mode only asks for its own fields', () => {
  assert.deepEqual(validateAuth('login', {}), { email: 'required', password: 'required' })
  assert.deepEqual(validateAuth('forgot', {}), { email: 'required' })
  assert.deepEqual(validateAuth('reset', {}), { password: 'required' })
  assert.deepEqual(validateAuth('signup', { ...good, name: ' ' }), { name: 'required' })
})

test('spaces around the email are fine, a broken one is not', () => {
  assert.deepEqual(validateAuth('forgot', { email: ' ana@mail.com ' }), {})
  assert.deepEqual(validateAuth('forgot', { email: 'ana@mail' }), { email: 'format' })
})

test('a new password has a minimum and must be repeated; logging in never says how long it is', () => {
  const short = { ...good, password: 'short', confirm: 'other' }
  assert.deepEqual(validateAuth('signup', short), { password: 'short', confirm: 'mismatch' })
  assert.deepEqual(validateAuth('reset', short), { password: 'short', confirm: 'mismatch' })
  assert.deepEqual(validateAuth('login', short), {})
})
