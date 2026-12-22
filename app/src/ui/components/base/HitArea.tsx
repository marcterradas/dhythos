import { Platform, View } from 'react-native'
import type { HitAreaProps as Props } from '@/ui/components/types'

const BORDER = 1

export default function HitArea({ y = 0, x = 0 }: Props) {
  if (Platform.OS !== 'web' || (!y && !x)) return null
  return (
    <View
      aria-hidden
      style={{ position: 'absolute', top: -y - BORDER, bottom: -y - BORDER, left: -x - BORDER, right: -x - BORDER }}
    />
  )
}
