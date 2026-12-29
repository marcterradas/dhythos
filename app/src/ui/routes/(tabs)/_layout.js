import { Tabs } from 'expo-router'
import { NavBar } from '@/ui/components'
import { useWide } from '@/ui/hooks/useWide'
import { useUnread } from '@/ui/hooks/useUnread'
import { useActiveWorkout } from '@/ui/hooks/useActiveWorkout'
import { useColors } from '@/ui/theme'
import { useT } from '@/ui/i18n'

// Tab routes. Our own NavBar draws them: left sidebar on wide screens, bottom bar on phones (brief §3).
// workout, settings: tabs so the nav stays visible (settings only in the sidebar; on phones it's in the top bar).
// Other routes (u/[handle]...) are stack screens on top.
export default function TabLayout() {
  const colors = useColors()
  const wide = useWide()
  const session = useActiveWorkout()
  const unread = useUnread(wide)
  const t = useT()
  return (
    <Tabs
      backBehavior="history"
      tabBar={props => <NavBar {...props} wide={wide} session={session} unread={unread} />}
      screenOptions={{
        headerShown: false,
        tabBarPosition: wide ? 'left' : 'bottom',
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('nav.home') }} />
      <Tabs.Screen name="explore" options={{ title: t('nav.explore') }} />
      <Tabs.Screen name="journal" options={{ title: t('nav.journal') }} />
      <Tabs.Screen name="messages" options={{ title: t('nav.messages') }} />
      <Tabs.Screen name="notifications" options={{ title: t('nav.notifications') }} />
      <Tabs.Screen name="profile" options={{ title: t('nav.profile') }} />
      <Tabs.Screen name="workout" />
      <Tabs.Screen name="settings" options={{ title: t('nav.settings') }} />
    </Tabs>
  )
}
