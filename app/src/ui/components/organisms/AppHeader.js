import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { space, touch, makeStyles, rem } from '@/ui/theme'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import { useWide } from '@/ui/hooks/useWide'
import { useT } from '@/ui/i18n'
import IconButton from '@/ui/components/base/IconButton'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import Wordmark from '@/ui/components/base/Wordmark'

// Compact top bar. Phone: mark + page `title` (`brand` = the full wordmark instead, for Home) + notifications + settings.
// Wide: the sidebar carries brand and notifications, so just the page `title`.
// ponytail: navigates with expo-router directly; for Storybook mock expo-router (or add onPress props then).
export default function AppHeader({ title, brand = false }) {
  const st = useSt()
  const wide = useWide()
  const t = useT()
  return (
    <View style={st.appHeader}>
      {wide ? (
        <Text variant="h2" accessibilityRole="header">
          {title}
        </Text>
      ) : (
        <Row gap={1}>
          <Pressable
            style={st.appHeader__brand}
            onPress={() => router.navigate('/')}
            accessibilityRole="link"
            accessibilityLabel={t('nav.brandHome')}
          >
            <Wordmark markOnly={!brand} />
          </Pressable>
          {!brand && (
            <Text variant="h2" accessibilityRole="header" numberOfLines={1}>
              {title}
            </Text>
          )}
        </Row>
      )}
      {!wide && (
        <View style={st.appHeader__actions}>
          <Bell />
          <IconButton
            icon="settings-outline"
            label={t('nav.settings')}
            size="lg"
            onPress={() => router.navigate('/settings')}
          />
        </View>
      )}
    </View>
  )
}

// Apart, so only phones (which show it) ask for unread notifications.
function Bell() {
  const st = useSt()
  const t = useT()
  const { data: unread } = useLoad(api.hasUnreadNotifications)
  return (
    <View>
      <IconButton
        icon="notifications-outline"
        label={t(unread ? 'nav.notificationsUnread' : 'nav.notifications')}
        size="lg"
        onPress={() => router.navigate('/notifications')}
      />
      {!!unread && <View style={st.appHeader__dot} pointerEvents="none" />}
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
    appHeader__brand: { minHeight: touch, minWidth: touch, justifyContent: 'center' },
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
