import type { ReactNode } from 'react'
import type { Href } from 'expo-router'
import Button from '@/ui/components/atoms/Button'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'

type Props = {
  children: ReactNode
  /** Dim text on the right, e.g. a count. */
  meta?: string
  /** Label of a small button on the right; needs `onAction` or `href`. */
  action?: string
  onAction?: () => void
  href?: Href
}

/** Section header: overline title, optional meta and action on the right. */
export default function SectionTitle({ children, meta, action, onAction, href }: Props) {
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
