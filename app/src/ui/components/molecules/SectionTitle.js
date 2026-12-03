import Button from '@/ui/components/atoms/Button'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'

// Section header: overline title, optional dim `meta` and/or a small `action` button (onAction or href) on the right.
export default function SectionTitle({ children, meta, action, onAction, href }) {
  return (
    <Row justify="space-between" gap={3}>
      <Text variant="overline">{children}</Text>
      <Row gap={3}>
        {!!meta && <Text variant="dim">{meta}</Text>}
        {!!action && <Button variant="secondary" size="sm" onPress={onAction} href={href}>{action}</Button>}
      </Row>
    </Row>
  )
}
