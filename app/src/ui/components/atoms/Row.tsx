import { View } from 'react-native'
import { space } from '@/ui/theme'
import type { RowProps as Props } from '@/ui/components/types'

export default function Row({ gap = 2, align = 'center', justify, wrap, ...props }: Props) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: align,
        justifyContent: justify,
        gap: space[gap],
        flexWrap: wrap ? 'wrap' : 'nowrap',
      }}
      {...props}
    />
  )
}
