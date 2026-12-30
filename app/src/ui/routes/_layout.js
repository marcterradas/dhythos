import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { FocusRing } from '@/ui/components'
import { useSession } from '@/ui/hooks/useSession'
import { useColors, useScheme } from '@/ui/theme'

// Every route except login needs an account: add new ones here, a route left out opens without one.
// ponytail: opening a link while logged out ends on Home after logging in, not on the link.
const PRIVATE = [
  '(tabs)',
  'post/[id]',
  'post/new',
  'rankeds/[event]',
  'routine/[id]',
  'session/[id]',
  'u/[handle]',
  'workouts/[id]',
]

export default function RootLayout() {
  const colors = useColors()
  const scheme = useScheme()
  const session = useSession()
  return (
    <>
      <FocusRing />
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {session !== 'loading' && (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
          <Stack.Protected guard={session === 'in'}>
            {PRIVATE.map(name => (
              <Stack.Screen key={name} name={name} />
            ))}
          </Stack.Protected>
          <Stack.Protected guard={session !== 'in'}>
            <Stack.Screen name="login" />
          </Stack.Protected>
        </Stack>
      )}
    </>
  )
}
