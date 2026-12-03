import { Image, StyleSheet, View } from 'react-native'
import { colors } from '@/ui/theme'
import type { AvatarProps as Props } from '@/ui/components/types'

const SIZES = { xs: 24, sm: 32, md: 40, lg: 64, xl: 96 }
const RINGS = { none: null, accent: colors.accent, story: colors.mood }

function useAvatar({ size = 'md', ring = 'none' }: Props) {
  const d = SIZES[size]
  const ringColor = RINGS[ring]
  return {
    ring: ringColor && [st.ring, { borderColor: ringColor, borderRadius: d }],
    image: [st.image, { width: d, height: d, borderRadius: d / 2 }],
  }
}

export default function Avatar(props: Props) {
  const a = useAvatar(props)
  return (
    <View style={a.ring}>
      <Image source={{ uri: props.src }} style={a.image} />
    </View>
  )
}

const st = StyleSheet.create({
  ring: { borderWidth: 2, padding: 2, alignSelf: 'flex-start' },
  image: { backgroundColor: colors.surface2 },
})
