// Post and comment rules. Error codes, translated by the UI.
export const COMMENT_MAX = 500
export const POST_TITLE_MAX = 100
export const POST_TEXT_MAX = 2000

/** → 'required' | 'tooLong' | null */
export function validateComment(text) {
  if (!text?.trim()) return 'required'
  return text.trim().length > COMMENT_MAX ? 'tooLong' : null
}

/** field → error code; empty = valid. The text is optional. */
export function validatePost({ title, text = '' }) {
  const errors = {}
  if (!title?.trim()) errors.title = 'required'
  else if (title.trim().length > POST_TITLE_MAX) errors.title = 'tooLong'
  if (text.trim().length > POST_TEXT_MAX) errors.text = 'tooLong'
  return errors
}
