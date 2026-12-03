import Button from '@/ui/components/atoms/Button'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import type { SectionTitleProps as Props } from '@/ui/components/types'

export default function SectionTitle({ children, meta, action, onAction, href }: Props) {
  return (
    <Row justify="space-between" gap={3}>
      <Text variant="overline">{children}</Text>
      <Row gap={3}>
        {!!meta && <Text variant="dim">{meta}</Text>}
        {!!action && (
          <Button variant="secondary" size="sm" onPress={onAction} href={href}>
            {action}
          </Button>
        )}
      </Row>
    </Row>
  )
}
