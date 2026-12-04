import { Image, StyleSheet, View } from 'react-native'
import { makeStyles } from '@/ui/theme'
import type { AvatarProps as Props } from '@/ui/components/types'

const SIZES = { xs: 24, sm: 32, md: 40, lg: 64, xl: 96 }
const useRings = makeStyles(colors => ({ none: null, accent: colors.accent, story: colors.mood }))

function useAvatar({ size = 'md', ring = 'none' }: Props) {
  const st = useSt()
  const RINGS = useRings()
  const d = SIZES[size]
  const ringColor = RINGS[ring]
  return {
    ring: ringColor && [st.avatar__ring, { borderColor: ringColor, borderRadius: d }],
    image: [st.avatar__image, { width: d, height: d, borderRadius: d / 2 }],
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

const useSt = makeStyles(colors =>
  StyleSheet.create({
    avatar__ring: { borderWidth: 2, padding: 2, alignSelf: 'flex-start' },
    avatar__image: { backgroundColor: colors.surface2 },
  }),
)
