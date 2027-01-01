import { test } from 'node:test'
import assert from 'node:assert/strict'
import { VIDEO_MAX_BYTES, validateVideo, videoType, withoutHiddenData } from 'shared/domain/video'

const ascii = s => [...s].map(c => c.charCodeAt(0))
const u32 = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
const box = (type, ...content) => {
  const body = content.flat()
  return [...u32(body.length + 8), ...ascii(type), ...body]
}
const file = (...boxes) => new Uint8Array(boxes.flat())
const ftyp = box('ftyp', ascii('isom'))
const string = bytes => String.fromCharCode(...bytes)

test('the type comes from the content, not from a name', () => {
  assert.equal(videoType(file(ftyp)), 'video/mp4')
  assert.equal(videoType(file(box('ftyp', ascii('qt  ')))), 'video/quicktime')
  assert.equal(videoType(new Uint8Array([1, 2, 3])), null)
})

test('a video has a maximum length and size', () => {
  const bytes = file(ftyp)
  assert.equal(validateVideo({ seconds: 30.2, bytes }), null)
  assert.equal(validateVideo({ seconds: 31, bytes }), 'tooLong')
  assert.equal(validateVideo({ seconds: 0, bytes }), 'format')
  assert.equal(validateVideo({ seconds: 5, bytes: new Uint8Array(20) }), 'format')
  const big = new Uint8Array(VIDEO_MAX_BYTES + 1)
  big.set(bytes)
  assert.equal(validateVideo({ seconds: 5, bytes: big }), 'tooBig')
})

test('the place it was filmed is wiped at every level, and nothing moves', () => {
  const place = ascii('+41.38+002.17/')
  const wide = [...u32(1), ...ascii('uuid'), ...u32(0), ...u32(16 + place.length), ...place] // 64-bit size
  const original = file(
    ftyp,
    box(
      'moov',
      box('mvhd', ascii('keep')),
      box('trak', box('tkhd', ascii('keep')), box('meta', place)),
      box('udta', place),
    ),
    wide,
    box('mdat', ascii('frames')),
  )
  const before = string(original)
  const clean = withoutHiddenData(original)
  assert.equal(clean.length, original.length)
  assert.ok(!string(clean).includes('+41'))
  assert.equal(string(clean).indexOf('frames'), before.indexOf('frames'))
  assert.equal(string(clean).split('keep').length, 3)
  assert.equal(string(original), before) // the original is not touched
})

test('a broken file is refused instead of uploaded as it is', () => {
  assert.throws(() => withoutHiddenData(file(ftyp, [...u32(999), ...ascii('moov')])), /Broken/)
  assert.throws(() => withoutHiddenData(file(ftyp, [...u32(4), ...ascii('moov')])), /Broken/)
})
