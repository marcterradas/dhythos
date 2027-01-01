const SIDE = 1280
const BITS_PER_SECOND = 2_000_000 // 30 s ≈ 8 MB

/**
 * Plays the video hidden and records it again at 720p: takes as long as the video. Gives back the address of the small
 * one, or the same address when this browser can't do it.
 * ponytail: the sound is lost. Upgrade: mix it in with Web Audio, which browsers only allow right after a tap.
 */
export async function compressVideo(uri) {
  // MP4 only: iPhones can't play the WebM some browsers record.
  const mimeType = ['video/mp4;codecs=avc1.42E01F', 'video/mp4'].find(type =>
    globalThis.MediaRecorder?.isTypeSupported(type),
  )
  if (!mimeType) return uri
  const video = document.createElement('video')
  Object.assign(video, { src: uri, muted: true, playsInline: true })
  let recorder, frame, timer, onHide
  try {
    await video.play()
    const scale = Math.min(1, SIDE / Math.max(video.videoWidth, video.videoHeight))
    const canvas = document.createElement('canvas')
    // The encoder needs even sizes.
    canvas.width = 2 * Math.round((video.videoWidth * scale) / 2)
    canvas.height = 2 * Math.round((video.videoHeight * scale) / 2)
    const context = canvas.getContext('2d')
    const draw = () => {
      context.drawImage(video, 0, 0, canvas.width, canvas.height)
      frame = requestAnimationFrame(draw)
    }
    draw()
    recorder = new MediaRecorder(canvas.captureStream(30), { mimeType, videoBitsPerSecond: BITS_PER_SECOND })
    const parts = []
    recorder.ondataavailable = e => parts.push(e.data)
    await new Promise((resolve, reject) => {
      recorder.onstop = resolve
      recorder.onerror = video.onerror = reject
      video.onended = () => recorder.stop()
      // A hidden page stops drawing: the result would be a frozen picture.
      onHide = () => document.hidden && reject(new Error('Page hidden'))
      document.addEventListener('visibilitychange', onHide)
      timer = setTimeout(() => reject(new Error('Stalled')), (video.duration + 15) * 1000)
      recorder.start()
    })
    return URL.createObjectURL(new Blob(parts, { type: 'video/mp4' }))
  } catch {
    return uri
  } finally {
    cancelAnimationFrame(frame)
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', onHide)
    if (recorder?.state === 'recording') recorder.stop()
    video.removeAttribute('src')
    video.load()
  }
}
