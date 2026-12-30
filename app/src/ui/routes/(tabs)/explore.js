import { View } from 'react-native'
import { AppHeader, DiscoverTab, Loading, RankedsTab, Screen, Tabs, Text } from '@/ui/components'
import { useExplore } from '@/ui/hooks/useExplore'

// Explore: Discover (search + filters → athletes, posts) · Rankeds (per-event ranks, marks, boards).
export default function ExploreScreen() {
  const x = useExplore()
  if (!x.data)
    return (
      <Screen header={<AppHeader title={x.title} />}>
        <Loading error={x.error} onRetry={x.retry} />
      </Screen>
    )

  return (
    <Screen header={<AppHeader title={x.title} />}>
      <Tabs value={x.tab} onChange={x.setTab} tabs={x.tabs} />
      {x.tab === 'discover' && <DiscoverTab data={x.data} showMore={x.showMore} />}
      {x.tab === 'rankeds' && (
        <View>
          <Text variant="muted">{x.rankedsIntro}</Text>
          <RankedsTab data={x.data} />
        </View>
      )}
    </Screen>
  )
}
