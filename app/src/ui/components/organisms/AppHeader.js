import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { space, touch, makeStyles, rem } from '@/ui/theme'
import { useWide } from '@/ui/hooks/useWide'
import { useT } from '@/ui/i18n'
import IconButton from '@/ui/components/base/IconButton'
import Text from '@/ui/components/base/Text'
import Wordmark from '@/ui/components/base/Wordmark'

// Compact top bar. Phone: wordmark + messages + notifications (not in the bottom bar).
// Wide: the sidebar carries brand and notifications, so just the page `title`.
// ponytail: always-on unread dot (upgrade: real unread count, also in the sidebar).
// ponytail: navigates with expo-router directly; for Storybook mock expo-router (or add onPress props then).
export default function AppHeader({ title }) {
  const st = useSt()
  const wide = useWide()
  const t = useT()
  return (
    <View style={st.appHeader}>
      {wide ? (
        <Text variant="h2">{title}</Text>
      ) : (
        <Pressable
          onPress={() => router.navigate('/')}
          accessibilityRole="link"
          accessibilityLabel={t('nav.brandHome')}
        >
          <Wordmark />
        </Pressable>
      )}
      {!wide && (
        <View style={st.appHeader__actions}>
          <IconButton
            icon="chatbubbles-outline"
            label={t('nav.messages')}
            size="lg"
            onPress={() => router.navigate('/messages')}
          />
          <View>
            <IconButton
              icon="notifications-outline"
              label={t('nav.notifications')}
              size="lg"
              onPress={() => router.navigate('/notifications')}
            />
            <View style={st.appHeader__dot} pointerEvents="none" />
          </View>
        </View>
      )}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    appHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: space[2],
      minHeight: touch,
    },
    appHeader__actions: { flexDirection: 'row' },
    appHeader__dot: {
      position: 'absolute',
      top: rem(0.625),
      right: rem(0.6875),
      width: rem(0.5),
      height: rem(0.5),
      borderRadius: rem(0.25),
      backgroundColor: colors.mood,
      borderWidth: 1.5,
      borderColor: colors.bg,
    },
  }),
)
