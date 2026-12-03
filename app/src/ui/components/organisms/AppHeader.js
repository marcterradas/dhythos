import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { colors, space, touch } from '@/ui/theme'
import { useWide } from '@/ui/hooks/useWide'
import IconButton from '@/ui/components/atoms/IconButton'
import Text from '@/ui/components/atoms/Text'
import Wordmark from '@/ui/components/atoms/Wordmark'

// Compact top bar. Phone: wordmark + notifications (not in the bottom bar).
// Wide: the sidebar carries brand and notifications, so just the page `title`.
// ponytail: always-on unread dot (upgrade: real unread count, also in the sidebar).
// ponytail: navigates with expo-router directly; for Storybook mock expo-router (or add onPress props then).
export default function AppHeader({ title }) {
  const wide = useWide()
  return (
    <View style={st.bar}>
      {wide ? (
        <Text variant="h2">{title}</Text>
      ) : (
        <Pressable onPress={() => router.navigate('/')} accessibilityRole="link" accessibilityLabel="DYTHOS home">
          <Wordmark />
        </Pressable>
      )}
      {!wide && (
        <View>
          <IconButton
            icon="notifications-outline"
            label="Notifications"
            size="lg"
            onPress={() => router.navigate('/notifications')}
          />
          <View style={st.dot} pointerEvents="none" />
        </View>
      )}
    </View>
  )
}

const st = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2], minHeight: touch },
  dot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.mood,
    borderWidth: 1.5,
    borderColor: colors.bg,
  },
})
