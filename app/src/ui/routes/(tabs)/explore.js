import { View } from 'react-native'
import { AppHeader, DiscoverTab, Leaderboard, ReviewQueue, Screen, Tabs, Text } from '@/ui/components'
import { useExplore } from '@/ui/hooks/useExplore'
import { space } from '@/ui/theme'

// Explore: Discover (search + curated lists) · Rankeds (leaderboard + tiers) · Review (community validation queue).
// Review stays its own segment, never mixed into discovery (brief §5.5).
export default function ExploreScreen() {
  const x = useExplore()
  if (!x.data) return <Screen><AppHeader title="Explore" /></Screen>

  return (
    <Screen>
      <AppHeader title="Explore" />
      <Tabs value={x.tab} onChange={x.setTab} tabs={x.tabs} />
      {x.tab === 'discover' && <DiscoverTab data={x.data} onTab={x.setTab} />}
      {x.tab === 'rankeds' && (
        <View style={{ gap: space[4] }}>
          <Text variant="muted">Optional competition. Ranked by eligible marks, not app usage.</Text>
          <Leaderboard friendsBoard={x.data.friendsBoard} globalBoard={x.data.globalBoard} />
        </View>
      )}
      {x.tab === 'review' && (
        <View style={{ gap: space[4] }}>
          <Text variant="muted">Review a performance against the event rules.</Text>
          <ReviewQueue queue={x.data.queue} stats={x.data.reviewerStats} onVote={x.vote} />
        </View>
      )}
    </Screen>
  )
}
