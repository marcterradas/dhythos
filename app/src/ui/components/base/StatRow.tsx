import { StyleSheet, View } from 'react-native'
import Text from '@/ui/components/base/Text'
import { space, makeStyles } from '@/ui/theme'
import type { StatRowProps as Props, StatItem } from '@/ui/components/types'

const useStatRow = (stats: Props['stats']) => stats.filter(Boolean) as StatItem[]

export default function StatRow({ stats }: Props) {
  const st = useSt()
  const items = useStatRow(stats)
  if (!items.length) return null
  return (
    <View style={st.row}>
      {items.map(([l, v], i) => (
        <View key={l} style={[st.stat, i > 0 && st.divider]}>
          <Text variant="dim">{l}</Text>
          <Text variant="h3">{v}</Text>
        </View>
      ))}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    row: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[3] },
    stat: { gap: 2, paddingRight: space[4] },
    divider: { paddingLeft: space[4], borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: colors.borderStrong },
  }),
)
