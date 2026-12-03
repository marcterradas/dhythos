import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useColors, useScheme } from '@/ui/theme'

export default function RootLayout() {
  const colors = useColors()
  const scheme = useScheme()
  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </>
  )
}
