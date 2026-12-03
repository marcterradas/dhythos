import type { ReactNode } from 'react'
import { View } from 'react-native'
import { colors, space } from '@/ui/theme'
import Icon, { type IconName } from '@/ui/components/atoms/Icon'
import Text from '@/ui/components/atoms/Text'

const copy = { title: 'Nothing yet' }

type Props = {
  icon?: IconName
  title?: string
  description?: string
  /** Optional call to action. */
  children?: ReactNode
}

/** Placeholder for empty lists. */
export default function EmptyState({ icon, title = copy.title, description, children }: Props) {
  return (
    <View style={{ alignItems: 'center', gap: space[2], padding: space[8] }}>
      {!!icon && <Icon name={icon} size={32} color={colors.textDim} />}
      <Text variant="h3">{title}</Text>
      {!!description && <Text variant="muted" align="center">{description}</Text>}
      {children}
    </View>
  )
}
