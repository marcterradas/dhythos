import { useWindowDimensions } from 'react-native'
import { bp } from '@/ui/theme'

// true when the window is at least `bp[size]` px wide (re-renders on resize/rotation).
export function useWide(size = 'wide') {
  return useWindowDimensions().width >= bp[size]
}
