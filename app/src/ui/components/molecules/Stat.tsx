import type { ReactNode } from 'react'
import { View } from 'react-native'
import Text from '@/ui/components/atoms/Text'

const ALIGN = { center: 'center', start: 'flex-start' } as const

type Props = {
  value: ReactNode
  label: string
  align?: keyof typeof ALIGN
}

/** Big number + caption. */
export default function Stat({ value, label, align = 'center' }: Props) {
  return (
    <View style={{ alignItems: ALIGN[align], gap: 2 }}>
      <Text variant="h3">{value}</Text>
      <Text variant="dim">{label}</Text>
    </View>
  )
}
