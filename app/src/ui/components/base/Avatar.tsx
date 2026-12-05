import { Image, StyleSheet, View } from 'react-native'
import { makeStyles, rem } from '@/ui/theme'
import type { AvatarProps as Props } from '@/ui/components/types'

const SIZES = { xs: rem(1.5), sm: rem(2), md: rem(2.5), lg: rem(4), xl: rem(6) }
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
    avatar__ring: { borderWidth: 2, padding: rem(0.125), alignSelf: 'flex-start' },
    avatar__image: { backgroundColor: colors.surface2 },
  }),
)
