import Ionicons from '@expo/vector-icons/Ionicons'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import Text from '@/ui/components/base/Text'
import { rank, space, useColors, rem } from '@/ui/theme'
import { useT } from '@/ui/i18n'
import type { RankEmblemProps as Props } from '@/ui/components/types'

type Glyph = keyof typeof Ionicons.glyphMap
type Shape = {
  glyph: Glyph
  radius: number
  border: number
  dashed?: boolean
  glyphScale?: number
  ring?: boolean
  rotate?: boolean
  star?: boolean
}

const SHAPES = {
  unranked: { glyph: 'help', radius: 0.5, border: 0.04, dashed: true },
  initiate: { glyph: 'remove', radius: 0.18, border: 0.06 },
  bronze: { glyph: 'ellipse', radius: 0.5, border: 0.08, glyphScale: 0.3 },
  silver: { glyph: 'chevron-up', radius: 0.5, border: 0.06, ring: true },
  gold: { glyph: 'star', radius: 0.22, border: 0.11 },
  diamond: { glyph: 'diamond', radius: 0.12, border: 0.07, rotate: true },
  titan: { glyph: 'prism', radius: 0.08, border: 0.08, star: true },
} satisfies Record<keyof typeof rank, Shape>
const SIZES = { xs: rem(1.5), sm: rem(2), md: rem(2.75), lg: rem(4.5), xl: rem(6) }

function useRankEmblem({ tier = 'unranked', size: sizeKey = 'sm', pending = false }: Props) {
  const colors = useColors()
  const t = useT()
  const size = SIZES[sizeKey]
  const s: Shape = SHAPES[tier] ?? SHAPES.unranked
  const c = rank[tier] ?? rank.unranked
  const box = s.rotate || s.star ? size * 0.74 : size
  const face: ViewStyle = {
    position: 'absolute',
    width: box,
    height: box,
    borderRadius: box * s.radius,
    borderWidth: Math.max(1.5, size * s.border),
    borderColor: c,
    backgroundColor: c + '26',
    borderStyle: s.dashed || pending ? 'dashed' : 'solid',
  }
  return {
    s,
    face,
    wrap: [st.rankEmblem, pending && st['rankEmblem--pending']],
    box: [st.rankEmblem__shape, { width: size, height: size }],
    turned: (s.rotate || s.star) && st['rankEmblem__face--turned'],
    ring: {
      position: 'absolute',
      width: size * 0.68,
      height: size * 0.68,
      borderRadius: size,
      borderWidth: Math.max(1, size * 0.03),
      borderColor: c,
    } as ViewStyle,
    glyphSize: Math.max(10, size * (s.glyphScale ?? 0.42)),
    glyphColor: tier === 'unranked' ? colors.textDim : c,
    a11y: t(pending ? 'rank.emblemPending' : 'rank.emblem', { tier: t(`tier.${tier}`) }),
  }
}

/** ponytail: Ionicons glyphs in View shapes. Upgrade: six original vector emblems via react-native-svg. */
export default function RankEmblem(props: Props) {
  const e = useRankEmblem(props)
  return (
    <View style={e.wrap} accessibilityLabel={e.a11y}>
      <View style={e.box}>
        {e.s.star && <View style={e.face} />}
        <View style={[e.face, e.turned]} />
        {e.s.ring && <View style={e.ring} />}
        <Ionicons name={e.s.glyph} size={e.glyphSize} color={e.glyphColor} />
      </View>
      {!!props.label && (
        <Text variant="small" weight="semibold">
          {props.label}
        </Text>
      )}
    </View>
  )
}

const st = StyleSheet.create({
  rankEmblem: { alignItems: 'center', gap: space[1] },
  'rankEmblem--pending': { opacity: 0.75 },
  rankEmblem__shape: { alignItems: 'center', justifyContent: 'center' },
  'rankEmblem__face--turned': { transform: [{ rotate: '45deg' }] },
})
