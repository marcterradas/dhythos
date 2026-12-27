import { test } from 'node:test'
import assert from 'node:assert/strict'
import { COMMENT_MAX, validateComment, validatePost } from 'shared/domain/posts'

test('a comment needs text and has a limit', () => {
  assert.equal(validateComment('  '), 'required')
  assert.equal(validateComment('x'.repeat(COMMENT_MAX + 1)), 'tooLong')
  assert.equal(validateComment(' Nice! '), null)
})

test('a post needs a title, the text is optional', () => {
  assert.deepEqual(validatePost({ title: ' ' }), { title: 'required' })
  assert.deepEqual(validatePost({ title: 'Leg day' }), {})
})
