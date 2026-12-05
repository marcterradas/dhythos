import { StyleSheet, View } from 'react-native'
import Text from '@/ui/components/base/Text'
import { space, makeStyles, rem } from '@/ui/theme'
import type { StatRowProps as Props, StatItem } from '@/ui/components/types'

const useStatRow = (stats: Props['stats']) => stats.filter(Boolean) as StatItem[]

export default function StatRow({ stats }: Props) {
  const st = useSt()
  const items = useStatRow(stats)
  if (!items.length) return null
  return (
    <View style={st.statRow}>
      {items.map(([l, v], i) => (
        <View key={l} style={[st.statRow__stat, i > 0 && st['statRow__stat--divided']]}>
          <Text variant="label">{l}</Text>
          <Text variant="h3">{v}</Text>
        </View>
      ))}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    statRow: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[3] },
    statRow__stat: { gap: rem(0.125), paddingRight: space[4] },
    'statRow__stat--divided': {
      paddingLeft: space[4],
      borderLeftWidth: StyleSheet.hairlineWidth,
      borderLeftColor: colors.borderStrong,
    },
  }),
)
