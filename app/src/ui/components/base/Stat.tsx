import { StyleSheet, View } from 'react-native'
import Text from '@/ui/components/base/Text'
import type { StatProps as Props } from '@/ui/components/types'
import { rem } from '@/ui/theme'

const ALIGN = { center: 'center', start: 'flex-start' } as const

export default function Stat({ value, label, align = 'center' }: Props) {
  return (
    <View style={[st.stat, { alignItems: ALIGN[align] }]}>
      <Text variant="h3">{value}</Text>
      <Text variant="dim">{label}</Text>
    </View>
  )
}

const st = StyleSheet.create({
  stat: { gap: rem(0.125) },
})
