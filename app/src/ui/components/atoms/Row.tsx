import { View, type ViewProps, type ViewStyle } from 'react-native'
import { space, type SpaceKey } from '@/ui/theme'

type Props = ViewProps & {
  /** Theme space key. */
  gap?: SpaceKey
  align?: ViewStyle['alignItems']
  justify?: ViewStyle['justifyContent']
  wrap?: boolean
}

/** Horizontal stack. */
export default function Row({ gap = 2, align = 'center', justify, wrap, style, ...props }: Props) {
  return (
    <View
      style={[{ flexDirection: 'row', alignItems: align, justifyContent: justify, gap: space[gap] ?? gap }, wrap && { flexWrap: 'wrap' }, style]}
      {...props}
    />
  )
}
