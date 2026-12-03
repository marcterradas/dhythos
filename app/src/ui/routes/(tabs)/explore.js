import { View } from 'react-native'
import { AppHeader, DiscoverTab, RankedsTab, Screen, Tabs, Text } from '@/ui/components'
import { useExplore } from '@/ui/hooks/useExplore'

// Explore: Discover (search + curated lists) · Rankeds (per-event ranks, marks, boards).
export default function ExploreScreen() {
  const x = useExplore()
  if (!x.data)
    return (
      <Screen>
        <AppHeader title={x.title} />
      </Screen>
    )

  return (
    <Screen>
      <AppHeader title={x.title} />
      <Tabs value={x.tab} onChange={x.setTab} tabs={x.tabs} />
      {x.tab === 'discover' && <DiscoverTab data={x.data} onTab={x.setTab} />}
      {x.tab === 'rankeds' && (
        <View>
          <Text variant="muted">{x.rankedsIntro}</Text>
          <RankedsTab data={x.data} />
        </View>
      )}
    </Screen>
  )
}
