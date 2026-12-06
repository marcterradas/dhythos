// Chat rules: a message is trimmed text, not empty, at most MESSAGE_MAX characters.
export const MESSAGE_MAX = 1000

/** Error code for a draft (`required` | `tooLong`), or null when it can be sent. */
export function validateMessage(text) {
  const s = String(text ?? '').trim()
  if (!s) return 'required'
  if (s.length > MESSAGE_MAX) return 'tooLong'
  return null
}
