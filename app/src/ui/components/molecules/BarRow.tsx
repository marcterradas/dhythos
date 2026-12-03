import { StyleSheet, View } from 'react-native'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors, fs, fw, radius, space } from '@/ui/theme'

type Props = {
  label: string
  value: string | number
  /** 0..1 */
  pct?: number
  /** 0..1, dimmer bar under the main one (e.g. previous session). */
  secondaryPct?: number | null
  /** Small badge, e.g. PR. */
  tag?: string
  /** Raw numbers under the bar. */
  caption?: string
}

const width = (p: number) => `${p * 100}%` as const

/** Labelled horizontal bar: label + value on one line, bar under it. */
export default function BarRow({ label, value, pct = 0, secondaryPct, tag, caption }: Props) {
  const a11y = [`${label}: ${value}`, tag, caption].filter(Boolean).join(', ')
  return (
    <View style={st.row} accessible accessibilityLabel={a11y}>
      <Row gap={2}>
        <Text variant="small" numberOfLines={1} style={{ flex: 1 }}>{label}</Text>
        {!!tag && <Text variant="dim" weight="bold" color={colors.accentInk} style={st.tag}>{tag}</Text>}
        <Text variant="small" weight="semibold" style={st.nums}>{value}</Text>
      </Row>
      <View style={st.track}><View style={[st.fill, { width: width(pct) }]} /></View>
      {secondaryPct != null && <View style={st.track}><View style={[st.fill, st.secondary, { width: width(secondaryPct) }]} /></View>}
      {!!caption && <Text variant="dim">{caption}</Text>}
    </View>
  )
}

const st = StyleSheet.create({
  row: { gap: 4, paddingVertical: space[1] },
  nums: { fontVariant: ['tabular-nums'] },
  track: { height: 6, borderRadius: radius.pill, backgroundColor: colors.surface2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.textDim },
  tag: { fontSize: fs.xs, fontWeight: fw.bold, letterSpacing: 0.5, backgroundColor: colors.accent, paddingVertical: 1, paddingHorizontal: 5, borderRadius: radius.sm, overflow: 'hidden' },
})
