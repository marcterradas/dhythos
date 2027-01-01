// The video of a workout: its limits, and removing what the camera hides in the file. Error codes, translated by the UI.
export const VIDEO_MAX_SEC = 30
/** The most the storage accepts per file. */
export const VIDEO_MAX_BYTES = 50 * 1024 * 1024

const text = (bytes, at) => String.fromCharCode(...bytes.subarray(at, at + 4))

/** What the file really is, read from its first bytes → 'video/mp4' | 'video/quicktime' | null (anything else). */
export function videoType(bytes) {
  if (text(bytes, 4) !== 'ftyp') return null
  return text(bytes, 8) === 'qt  ' ? 'video/quicktime' : 'video/mp4'
}

/**
 * → 'format' | 'tooLong' | 'tooBig' | null. Half a second of margin: a "30 s" recording is often 30.2.
 * @param {{ seconds: number, bytes: Uint8Array }} video
 */
export function validateVideo({ seconds, bytes }) {
  if (!(seconds > 0) || !videoType(bytes)) return 'format'
  if (seconds > VIDEO_MAX_SEC + 0.5) return 'tooLong'
  return bytes.length > VIDEO_MAX_BYTES ? 'tooBig' : null
}

// MP4 and MOV files are boxes inside boxes: [size, 4 bytes][type, 4 bytes][content].
const PARENTS = ['moov', 'trak']
const HIDDEN = ['udta', 'meta', 'uuid']

/**
 * A copy without the camera's notes: where it was filmed, the phone model… Those boxes are emptied and marked as free
 * space, not cut out, because the rest of the file points to positions in it. Throws if the file is broken.
 */
export function withoutHiddenData(original) {
  const bytes = original.slice()
  const view = new DataView(bytes.buffer)
  const clean = (start, end) => {
    for (let at = start; at + 8 <= end;) {
      let size = view.getUint32(at)
      let head = 8
      if (size === 1) {
        if (at + 16 > end) throw new Error('Broken video')
        size = Number(view.getBigUint64(at + 8))
        head = 16
      } else if (size === 0) size = end - at // the last box: up to the end
      if (size < head || at + size > end) throw new Error('Broken video')
      const type = text(bytes, at + 4)
      if (PARENTS.includes(type)) clean(at + head, at + size)
      else if (HIDDEN.includes(type)) {
        for (let i = 0; i < 4; i++) bytes[at + 4 + i] = 'free'.charCodeAt(i)
        bytes.fill(0, at + head, at + size)
      }
      at += size
    }
  }
  clean(0, bytes.length)
  return bytes
}
