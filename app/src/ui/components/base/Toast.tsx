import { StyleSheet, View } from 'react-native'
import { Link } from 'expo-router'
import { fw, radius, space, makeStyles } from '@/ui/theme'
import Text from '@/ui/components/base/Text'
import type { ToastProps as Props } from '@/ui/components/types'

export default function Toast({ message, action, href }: Props) {
  const st = useSt()
  if (!message) return null
  return (
    <View accessibilityLiveRegion="polite" style={[st.toast, { pointerEvents: href ? 'auto' : 'none' }]}>
      <Text variant="small" weight="semibold" tone="inverse">
        {message}
        {!!action && !!href && (
          <>
            {' '}
            ·{' '}
            <Link href={href} style={st.toast__action}>
              {action} ›
            </Link>
          </>
        )}
      </Text>
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    toast: {
      position: 'absolute',
      bottom: space[4],
      alignSelf: 'center',
      backgroundColor: colors.text,
      paddingVertical: space[3],
      paddingHorizontal: space[5],
      borderRadius: radius.pill,
    },
    toast__action: { color: colors.accentInk, fontWeight: fw.bold },
  }),
)
