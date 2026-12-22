import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { FocusRing } from '@/ui/components'
import { useColors, useScheme } from '@/ui/theme'

export default function RootLayout() {
  const colors = useColors()
  const scheme = useScheme()
  return (
    <>
      <FocusRing />
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </>
  )
}
