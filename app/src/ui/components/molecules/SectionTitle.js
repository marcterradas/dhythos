import { Pressable } from 'react-native'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors } from '@/ui/theme'

// Section header in the Home style: overline title, optional dim `meta` and/or underlined `action` on the right.
export default function SectionTitle({ children, meta, action, onAction }) {
  return (
    <Row justify="space-between" gap={3}>
      <Text variant="overline">{children}</Text>
      <Row gap={3}>
        {!!meta && <Text variant="dim">{meta}</Text>}
        {!!action && (
          <Pressable onPress={onAction} accessibilityRole="button" hitSlop={8}>
            <Text variant="dim" color={colors.textMuted} style={{ textDecorationLine: 'underline' }}>{action}</Text>
          </Pressable>
        )}
      </Row>
    </Row>
  )
}
