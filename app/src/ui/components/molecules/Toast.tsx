import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { colors, radius, space } from '@/ui/theme'
import Text from '@/ui/components/atoms/Text'

type Props = {
  message?: string | null
  /** Replaces `message`, e.g. a Link to make the toast tappable. */
  children?: ReactNode
}

/** Floating message at the bottom; pair with useToast(). Renders nothing without content. */
export default function Toast({ message, children }: Props) {
  if (!message && !children) return null
  return (
    <View accessibilityLiveRegion="polite" style={[st.toast, { pointerEvents: children ? 'auto' : 'none' }]}>
      <Text variant="small" weight="semibold" color={colors.bg}>{children ?? message}</Text>
    </View>
  )
}

const st = StyleSheet.create({
  toast: { position: 'absolute', bottom: space[4], alignSelf: 'center', backgroundColor: colors.text, paddingVertical: space[3], paddingHorizontal: space[5], borderRadius: radius.pill },
})
