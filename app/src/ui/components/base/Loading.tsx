import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { space, useColors } from '@/ui/theme'
import Button from '@/ui/components/base/Button'
import EmptyState from '@/ui/components/base/EmptyState'
import { useT } from '@/ui/i18n'
import type { LoadingProps as Props } from '@/ui/components/types'

export default function Loading({ error, onRetry }: Props) {
  const t = useT()
  const colors = useColors()
  if (!error)
    return (
      <View style={st.loading}>
        <ActivityIndicator color={colors.textDim} accessibilityLabel={t('common.loading')} />
      </View>
    )
  return (
    <EmptyState icon="cloud-offline-outline" title={t('common.loadError')} description={t('common.loadErrorText')}>
      <Button variant="secondary" onPress={onRetry}>
        {t('common.retry')}
      </Button>
    </EmptyState>
  )
}

const st = StyleSheet.create({
  loading: { padding: space[8] },
})
