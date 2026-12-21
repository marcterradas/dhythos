import Ionicons from '@expo/vector-icons/Ionicons'
import { Image, StyleSheet, View } from 'react-native'
import { makeStyles, rem, useColors } from '@/ui/theme'
import type { AvatarProps as Props } from '@/ui/components/types'

const SIZES = { xs: rem(1.5), sm: rem(2), md: rem(2.5), lg: rem(4), xl: rem(6) }
const useRings = makeStyles(colors => ({ none: null, accent: colors.accent, story: colors.mood }))

function useAvatar({ src, size = 'md', ring = 'none' }: Props) {
  const st = useSt()
  const RINGS = useRings()
  const colors = useColors()
  const d = SIZES[size]
  const ringColor = RINGS[ring]
  return {
    source: src ? { uri: src } : null,
    placeholder: [st.avatar__image, st.avatar__placeholder, { width: d, height: d, borderRadius: d / 2 }],
    ring: ringColor && [st.avatar__ring, { borderColor: ringColor, borderRadius: d }],
    image: [st.avatar__image, { width: d, height: d, borderRadius: d / 2 }],
    glyph: { size: d * 0.6, color: colors.textMuted },
  }
}

export default function Avatar(props: Props) {
  const a = useAvatar(props)
  return (
    <View style={a.ring}>
      {a.source ? (
        <Image source={a.source} style={a.image} />
      ) : (
        <View style={a.placeholder} accessibilityRole="image">
          <Ionicons name="person" size={a.glyph.size} color={a.glyph.color} />
        </View>
      )}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    avatar__ring: { borderWidth: 2, padding: rem(0.125), alignSelf: 'flex-start' },
    avatar__image: { backgroundColor: colors.surface2 },
    avatar__placeholder: { alignItems: 'center', justifyContent: 'center' },
  }),
)
