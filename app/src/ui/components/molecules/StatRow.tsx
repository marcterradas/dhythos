import { StyleSheet, View } from 'react-native'
import Text from '@/ui/components/atoms/Text'
import { colors, fs, space } from '@/ui/theme'

export type StatItem = [label: string, value: string | number]

type Props = {
  /** Falsy entries are skipped, so callers can write `x && ['Label', x]` (missing ≠ 0). */
  stats: (StatItem | false | null | undefined | 0 | '')[]
}

/** Strava-style numbers: small label over a big value, hairline dividers. Renders nothing when empty. */
export default function StatRow({ stats }: Props) {
  const items = stats.filter(Boolean) as StatItem[]
  if (!items.length) return null
  return (
    <View style={st.row}>
      {items.map(([l, v], i) => (
        <View key={l} style={[st.stat, i > 0 && st.divider]}>
          <Text variant="dim">{l}</Text>
          <Text weight="semibold" style={{ fontSize: fs.lg }}>{v}</Text>
        </View>
      ))}
    </View>
  )
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[3] },
  stat: { gap: 2, paddingRight: space[4] },
  divider: { paddingLeft: space[4], borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: colors.borderStrong },
})
