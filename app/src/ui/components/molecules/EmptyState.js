import { View } from 'react-native'
import { colors, space } from '@/ui/theme'
import Icon from '@/ui/components/atoms/Icon'
import Text from '@/ui/components/atoms/Text'

// Placeholder for empty lists. icon = optional Ionicons name. children = optional call to action.
export default function EmptyState({ icon, title = 'Nothing yet', description, children }) {
  return (
    <View style={{ alignItems: 'center', gap: space[2], padding: space[8] }}>
      {!!icon && <Icon name={icon} size={32} color={colors.textDim} />}
      <Text variant="h3">{title}</Text>
      {!!description && <Text variant="muted" align="center">{description}</Text>}
      {children}
    </View>
  )
}
