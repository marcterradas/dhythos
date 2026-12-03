import { View } from 'react-native'
import Icon from '@/ui/components/atoms/Icon'
import Text from '@/ui/components/atoms/Text'
import { colors, rank, space } from '@/ui/theme'

// Rankeds tier emblem (brief §7.2), built from Views until we have SVG artwork.
// Each tier differs by silhouette + glyph, not only colour: Initiate stone square · one line; Bronze disc · dot;
// Silver double ring · chevron; Gold thick shield-square · star; Diamond rotated facet · diamond; Titan eight-point · prism.
// ponytail: Ionicons glyphs in View shapes. Upgrade: six original vector emblems via react-native-svg.
// Props: tier ('initiate'…'titan' | 'unranked'), size px (20–120), label (show the tier name under it), pending (dashed, dimmed).
const SHAPE = {
  unranked: { glyph: 'help', radius: 0.5, border: 0.04, dashed: true },
  initiate: { glyph: 'remove', radius: 0.18, border: 0.06 },
  bronze: { glyph: 'ellipse', radius: 0.5, border: 0.08, glyphScale: 0.3 },
  silver: { glyph: 'chevron-up', radius: 0.5, border: 0.06, ring: true },
  gold: { glyph: 'star', radius: 0.22, border: 0.11 },
  diamond: { glyph: 'diamond', radius: 0.12, border: 0.07, rotate: true },
  titan: { glyph: 'prism', radius: 0.08, border: 0.08, star: true },
}

export default function RankEmblem({ tier = 'unranked', size = 32, label, pending = false }) {
  const s = SHAPE[tier] ?? SHAPE.unranked
  const c = rank[tier] ?? rank.unranked
  const box = s.rotate || s.star ? size * 0.74 : size
  const face = {
    position: 'absolute', width: box, height: box, borderRadius: box * s.radius, borderWidth: Math.max(1.5, size * s.border),
    borderColor: c, backgroundColor: c + '26', borderStyle: s.dashed || pending ? 'dashed' : 'solid',
  }
  return (
    <View style={{ alignItems: 'center', gap: space[1], opacity: pending ? 0.75 : 1 }} accessibilityLabel={`${tier} emblem${pending ? ', pending' : ''}`}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        {s.star && <View style={face} />}
        <View style={[face, (s.rotate || s.star) && { transform: [{ rotate: '45deg' }] }]} />
        {s.ring && <View style={{ position: 'absolute', width: size * 0.68, height: size * 0.68, borderRadius: size, borderWidth: Math.max(1, size * 0.03), borderColor: c }} />}
        <Icon name={s.glyph} size={Math.max(10, size * (s.glyphScale ?? 0.42))} color={tier === 'unranked' ? colors.textDim : c} />
      </View>
      {!!label && <Text variant="small" weight="semibold">{label}</Text>}
    </View>
  )
}
