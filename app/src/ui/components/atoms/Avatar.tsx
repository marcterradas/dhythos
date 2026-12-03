import { Image, View } from 'react-native'
import { colors } from '@/ui/theme'

const SIZES = { xs: 24, sm: 32, md: 40, lg: 64, xl: 96 }
const RINGS = { none: null, accent: colors.accent, story: colors.mood }

type Props = {
  src: string
  /** Preset or exact px. */
  size?: keyof typeof SIZES | number
  /** `story` = unseen story. */
  ring?: keyof typeof RINGS
}

export default function Avatar({ src, size = 'md', ring = 'none' }: Props) {
  const d = typeof size === 'number' ? size : SIZES[size]
  const ringColor = RINGS[ring]
  return (
    <View style={ringColor && { borderWidth: 2, borderColor: ringColor, borderRadius: d, padding: 2, alignSelf: 'flex-start' }}>
      <Image source={{ uri: src }} style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: colors.surface2 }} />
    </View>
  )
}
