import { View } from 'react-native'
import Text from '@/ui/components/atoms/Text'

// Big number + caption. align: center | start
export default function Stat({ value, label, align = 'center' }) {
  return (
    <View style={{ alignItems: align === 'center' ? 'center' : 'flex-start', gap: 2 }}>
      <Text variant="h3">{value}</Text>
      <Text variant="dim">{label}</Text>
    </View>
  )
}
