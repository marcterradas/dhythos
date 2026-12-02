import { View } from 'react-native'
import { AppHeader, Leaderboard, Screen, Text } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { space } from '@/ui/theme'

async function loadRankeds() {
  const [friendsBoard, globalBoard] = await Promise.all([api.getFriendsBoard(), api.getGlobalBoard()])
  return { friendsBoard, globalBoard }
}

// ponytail: Rankeds = the existing leaderboard for now. Brief §7 (events, thresholds, submissions,
// duels) is the next phase; it plugs in here.
export default function RankedsScreen() {
  const { data } = useLoad(loadRankeds)
  return (
    <Screen>
      <AppHeader />
      <View style={{ gap: space[1] }}>
        <Text variant="h1">Rankeds</Text>
        <Text variant="muted">Optional competition. Ranked by eligible marks, not app usage.</Text>
      </View>
      {data && <Leaderboard friendsBoard={data.friendsBoard} globalBoard={data.globalBoard} />}
    </Screen>
  )
}
