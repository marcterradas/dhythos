import { View } from 'react-native'
import { sportOf } from 'shared/domain/catalog'
import { colors, radius } from '@/ui/theme'
import Icon from '@/ui/components/atoms/Icon'

const SIZE = { sm: [28, 14], md: [40, 18], lg: [48, 22] }

export default function SportIcon({ sport, size = 'md' }) {
  const [d, f] = SIZE[size]
  return (
    <View style={{ width: d, height: d, borderRadius: radius.md, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={sportOf(sport)?.icon || 'fitness-outline'} size={f} color={colors.textMuted} />
    </View>
  )
}
