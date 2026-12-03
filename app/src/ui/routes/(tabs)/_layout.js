import { Tabs } from 'expo-router'
import { NavBar } from '@/ui/components'
import { useWide } from '@/ui/hooks/useWide'
import { useActiveWorkout } from '@/ui/hooks/useActiveWorkout'
import { colors } from '@/ui/theme'

// Tab routes. Our own NavBar draws them: left sidebar on wide screens, bottom bar on phones (brief §3).
// Other routes (settings, workout, u/[handle]...) are stack screens on top.
export default function TabLayout() {
  const wide = useWide()
  const session = useActiveWorkout()
  return (
    <Tabs
      tabBar={props => <NavBar {...props} wide={wide} session={session} />}
      screenOptions={{
        headerShown: false,
        tabBarPosition: wide ? 'left' : 'bottom',
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="search" options={{ title: 'Explore' }} />
      <Tabs.Screen name="journal" options={{ title: 'Journal' }} />
      <Tabs.Screen name="rankeds" options={{ title: 'Rankeds' }} />
      <Tabs.Screen name="notifications" options={{ title: 'Notifications' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  )
}
