import { StyleSheet, View } from 'react-native'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors, fs, fw, radius, space } from '@/ui/theme'

// Labelled horizontal bar: label + value on one line, bar under it. pct / secondaryPct are 0..1;
// the secondary bar (e.g. previous session) sits under the main one, dimmer. tag = small badge (e.g. PR),
// caption = the raw numbers under the bar.
export default function BarRow({ label, value, pct = 0, secondaryPct, tag, caption }) {
  return (
    <View style={st.row} accessible accessibilityLabel={[`${label}: ${value}`, tag, caption].filter(Boolean).join(', ')}>
      <Row gap={2}>
        <Text variant="small" numberOfLines={1} style={{ flex: 1 }}>{label}</Text>
        {!!tag && <Text variant="dim" weight="bold" color={colors.accentInk} style={st.tag}>{tag}</Text>}
        <Text variant="small" weight="semibold" style={st.nums}>{value}</Text>
      </Row>
      <View style={st.track}><View style={[st.fill, { width: `${pct * 100}%` }]} /></View>
      {secondaryPct != null && <View style={st.track}><View style={[st.fill, st.secondary, { width: `${secondaryPct * 100}%` }]} /></View>}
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
