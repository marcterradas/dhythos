import { Pressable, StyleSheet, View } from 'react-native'
import { Link } from 'expo-router'
import { AppHeader, Avatar, Button, Post, Row, Screen, SectionTitle, Text } from '@/ui/components'
import { useHome } from '@/ui/hooks/useHome'
import { colors, radius, space } from '@/ui/theme'

// Home = timeline of followed athletes' activity posts, newest first. Right rail (wide only): suggested athletes.
export default function HomeScreen() {
  const { loading, me, posts, suggestions } = useHome()
  if (loading) return <Screen><AppHeader title="Home" /></Screen>

  const aside = suggestions.length > 0 && (
    <View style={st.railBlock}>
      <SectionTitle action="See all" href="/explore">Suggested athletes</SectionTitle>
      {suggestions.map(u => (
        <Row key={u.id} gap={3}>
          <Link href={u.href} asChild>
            <Pressable accessibilityLabel={`${u.name}'s profile`}>
              <Avatar src={u.avatar} size="sm" />
            </Pressable>
          </Link>
          <View style={st.who}>
            <Text variant="small" weight="medium" numberOfLines={1}>{u.name}</Text>
            <Text variant="dim" numberOfLines={1}>{u.sport}</Text>
          </View>
          <Button size="sm" variant={u.following ? 'secondary' : 'primary'} onPress={u.toggle}>
            {u.following ? 'Following' : 'Follow'}
          </Button>
        </Row>
      ))}
    </View>
  )

  return (
    <Screen aside={aside} style={{ gap: 0 }}>
      <AppHeader title="Home" />
      {posts.map(p => <Post key={p.id} post={p} me={me} />)}
      <View style={st.end}>
        <Text weight="semibold">{posts.length ? 'You’re caught up' : 'Follow athletes to build your feed'}</Text>
        <Button variant="secondary" size="sm" href="/explore">{posts.length ? 'Discover more in Explore' : 'Find athletes in Explore'}</Button>
      </View>
    </Screen>
  )
}

const st = StyleSheet.create({
  end: { alignItems: 'center', gap: space[3], paddingVertical: space[8] },
  who: { flex: 1, minWidth: 0 },
  railBlock: {
    gap: space[4], padding: space[4], borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderStrong, backgroundColor: colors.bgElevated,
  },
})
