import { StyleSheet, View } from 'react-native'
import Text from '@/ui/components/base/Text'
import { space, rem } from '@/ui/theme'
import type { StatRowProps as Props, StatItem } from '@/ui/components/types'

const useStatRow = (stats: Props['stats']) => stats.filter(Boolean) as StatItem[]

export default function StatRow({ stats }: Props) {
  const items = useStatRow(stats)
  if (!items.length) return null
  return (
    <View style={st.statRow}>
      {items.map(([l, v]) => (
        <View key={l} style={st.statRow__stat}>
          <Text variant="label">{l}</Text>
          <Text variant="h3">{v}</Text>
        </View>
      ))}
    </View>
  )
}

const st = StyleSheet.create({
  statRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space[6], rowGap: space[3] },
  statRow__stat: { gap: rem(0.125) },
})
