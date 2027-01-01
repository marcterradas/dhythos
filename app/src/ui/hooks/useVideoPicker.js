import { useState } from 'react'
import { Platform } from 'react-native'
import { launchImageLibraryAsync, VideoExportPreset } from 'expo-image-picker'
import { compressVideo } from '@/ui/compressVideo'
import { useToast } from '@/ui/hooks/useToast'
import { useT } from '@/ui/i18n'
import { VIDEO_MAX_BYTES, VIDEO_MAX_SEC, validateVideo } from 'shared/domain/video'

const web = Platform.OS === 'web'

// Choose a video of the device and make it small: `await pick()` → VideoFile, or null (cancelled or not valid, then
// `error` says why). Browsers only open the picker straight from a tap: call `pick` first thing in the handler.
export function useVideoPicker() {
  const t = useT()
  const [preparing, setPreparing] = useState(false)
  const [error, showError] = useToast(5000)
  const refuse = code => {
    showError(t(`error.video.${code}`, { sec: VIDEO_MAX_SEC, mb: VIDEO_MAX_BYTES / 1024 / 1024 }))
    return null
  }
  async function pick() {
    try {
      const { assets } = await launchImageLibraryAsync({
        mediaTypes: ['videos'],
        // iOS only: trims to the limit and compresses to 720p.
        allowsEditing: Platform.OS === 'ios',
        videoMaxDuration: VIDEO_MAX_SEC,
        videoExportPreset: VideoExportPreset.H264_1280x720,
      })
      const asset = assets?.[0]
      if (!asset) return null
      setPreparing(true)
      // The web gives seconds, phones milliseconds.
      const seconds = web ? asset.duration : asset.duration / 1000
      // Before compressing, which takes as long as the video, and before a huge file fills the phone's memory.
      if (seconds > VIDEO_MAX_SEC + 0.5) return refuse('tooLong')
      if (!web && asset.fileSize > VIDEO_MAX_BYTES) return refuse('tooBig')
      const small = await fetch(await compressVideo(asset.uri))
      const video = { seconds, bytes: new Uint8Array(await small.arrayBuffer()) }
      const invalid = validateVideo(video)
      return invalid ? refuse(invalid) : video
    } catch {
      return refuse('format')
    } finally {
      setPreparing(false)
    }
  }
  return { pick, preparing, error }
}
