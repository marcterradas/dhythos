import { View, type ViewStyle } from 'react-native'
import Icon, { type IconName } from '@/ui/components/atoms/Icon'
import Text from '@/ui/components/atoms/Text'
import { colors, rank, space } from '@/ui/theme'

type Shape = { glyph: IconName; radius: number; border: number; dashed?: boolean; glyphScale?: number; ring?: boolean; rotate?: boolean; star?: boolean }

const SHAPES = {
  unranked: { glyph: 'help', radius: 0.5, border: 0.04, dashed: true },
  initiate: { glyph: 'remove', radius: 0.18, border: 0.06 },
  bronze: { glyph: 'ellipse', radius: 0.5, border: 0.08, glyphScale: 0.3 },
  silver: { glyph: 'chevron-up', radius: 0.5, border: 0.06, ring: true },
  gold: { glyph: 'star', radius: 0.22, border: 0.11 },
  diamond: { glyph: 'diamond', radius: 0.12, border: 0.07, rotate: true },
  titan: { glyph: 'prism', radius: 0.08, border: 0.08, star: true },
} satisfies Record<keyof typeof rank, Shape>

const copy = { emblem: (tier: string, pending: boolean) => `${tier} emblem${pending ? ', pending' : ''}` }

type Props = {
  tier?: keyof typeof rank
  /** px, 20–120. */
  size?: number
  /** Tier name shown under the emblem. */
  label?: string
  /** Dashed and dimmed: mark not confirmed yet. */
  pending?: boolean
}

function useRankEmblem({ tier = 'unranked', size = 32, pending = false }: Props) {
  const s: Shape = SHAPES[tier] ?? SHAPES.unranked
  const c = rank[tier] ?? rank.unranked
  const box = s.rotate || s.star ? size * 0.74 : size
  const face: ViewStyle = {
    position: 'absolute', width: box, height: box, borderRadius: box * s.radius, borderWidth: Math.max(1.5, size * s.border),
    borderColor: c, backgroundColor: c + '26', borderStyle: s.dashed || pending ? 'dashed' : 'solid',
  }
  return {
    s,
    face,
    turned: (s.rotate || s.star) && { transform: [{ rotate: '45deg' }] },
    ring: { position: 'absolute', width: size * 0.68, height: size * 0.68, borderRadius: size, borderWidth: Math.max(1, size * 0.03), borderColor: c } as ViewStyle,
    glyphSize: Math.max(10, size * (s.glyphScale ?? 0.42)),
    glyphColor: tier === 'unranked' ? colors.textDim : c,
    a11y: copy.emblem(tier, pending),
  }
}

/**
 * Rankeds tier emblem (brief §7.2). Tiers differ by silhouette + glyph, never colour alone.
 * ponytail: Ionicons glyphs in View shapes. Upgrade: six original vector emblems via react-native-svg.
 */
export default function RankEmblem(props: Props) {
  const { size = 32, label, pending = false } = props
  const e = useRankEmblem(props)
  return (
    <View style={{ alignItems: 'center', gap: space[1], opacity: pending ? 0.75 : 1 }} accessibilityLabel={e.a11y}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        {e.s.star && <View style={e.face} />}
        <View style={[e.face, e.turned]} />
        {e.s.ring && <View style={e.ring} />}
        <Icon name={e.s.glyph} size={e.glyphSize} color={e.glyphColor} />
      </View>
      {!!label && <Text variant="small" weight="semibold">{label}</Text>}
    </View>
  )
}
