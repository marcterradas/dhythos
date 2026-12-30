import { launchImageLibraryAsync } from 'expo-image-picker'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import { useToast } from '@/ui/hooks/useToast'
import { useT } from '@/ui/i18n'

/**
 * Every photo is drawn again as a smaller JPEG. That also drops what the camera hides in the file, like the place it
 * was taken: never upload the original.
 */
async function shrink(uri, side) {
  const image = await ImageManipulator.manipulate(uri, { maxWidth: side, maxHeight: side }).renderAsync()
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true })
  return { uri: saved.uri, base64: saved.base64 }
}

// Choose photos of the device: `await pick(max)` → Photo[] ([] = cancelled or unreadable, then `error` says it).
// `side` = longest side in pixels. `square` = one photo, cropped on phones.
// Browsers only open the picker straight from a tap: call `pick` first thing in the handler.
export function usePhotoPicker({ side, square = false }) {
  const t = useT()
  const [error, showError] = useToast(5000)
  async function pick(max = 1) {
    try {
      const { assets } = await launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: square,
        aspect: [1, 1],
        allowsMultipleSelection: max > 1,
        selectionLimit: max,
      })
      // The web has no limit of its own. One at a time: several full-size photos at once can exhaust a phone's memory.
      const photos = []
      for (const a of (assets ?? []).slice(0, max)) photos.push(await shrink(a.uri, side))
      return photos
    } catch {
      showError(t('photo.unreadable'))
      return []
    }
  }
  return { pick, error }
}
