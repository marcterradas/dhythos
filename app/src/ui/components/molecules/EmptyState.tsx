import { StyleSheet, View } from 'react-native'
import { space } from '@/ui/theme'
import Icon from '@/ui/components/atoms/Icon'
import Text from '@/ui/components/atoms/Text'
import type { EmptyStateProps as Props } from '@/ui/components/types'

const copy = { title: 'Nothing yet' }

export default function EmptyState({ icon, title = copy.title, description, children }: Props) {
  return (
    <View style={st.box}>
      {!!icon && <Icon name={icon} size="xxl" tone="dim" />}
      <Text variant="h3">{title}</Text>
      {!!description && (
        <Text variant="muted" align="center">
          {description}
        </Text>
      )}
      {children}
    </View>
  )
}

const st = StyleSheet.create({
  box: { alignItems: 'center', gap: space[2], padding: space[8] },
})
