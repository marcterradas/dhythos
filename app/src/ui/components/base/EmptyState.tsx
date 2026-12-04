import { StyleSheet, View } from 'react-native'
import { space } from '@/ui/theme'
import Icon from '@/ui/components/base/Icon'
import Text from '@/ui/components/base/Text'
import { useT } from '@/ui/i18n'
import type { EmptyStateProps as Props } from '@/ui/components/types'

export default function EmptyState({ icon, title, description, children }: Props) {
  const t = useT()
  return (
    <View style={st.emptyState}>
      {!!icon && <Icon name={icon} size="xxl" tone="dim" />}
      <Text variant="h3">{title ?? t('empty.title')}</Text>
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
  emptyState: { alignItems: 'center', gap: space[2], padding: space[8] },
})
