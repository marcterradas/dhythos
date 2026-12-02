import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Link, router } from 'expo-router'
import { AppHeader, Avatar, Button, Post, Row, Screen, Text } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { colors, radius, space } from '@/ui/theme'

async function loadHome() {
  const [me, posts, challenges, suggestions] = await Promise.all([
    api.getMe(), api.getFeed(), api.getChallenges(), api.getSuggestions(),
  ])
  return {
    me, posts,
    challenges: challenges.slice(0, 3),
    suggestions: suggestions.slice(0, 4),
  }
}

// Home = social timeline only (brief §4): followed athletes' posts, newest first.
// ponytail: stories dropped for the prototype. Restore StoriesRow/StoryViewer from git (api.getStories still exists).
// No dashboard cards, no review queue (that's Explore). Right rail only on wide screens.
export default function HomeScreen() {
  const { data } = useLoad(loadHome)
  // ponytail: follow is local state until the API has followUser().
  const [followed, setFollowed] = useState(() => new Set())

  if (!data) return <Screen><AppHeader title="Home" /></Screen>
  const { me, posts, challenges, suggestions } = data
  const toggleFollow = id => setFollowed(prev => {
    const next = new Set(prev)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })

  const aside = (
    <>
      {challenges.length > 0 && (
        <View style={st.railBlock}>
          <RailHead title="Active challenges" href="/search" />
          {challenges.map(c => (
            <View key={c.id} style={{ gap: space[2] }}>
              <Row justify="space-between">
                <Text variant="small" weight="medium" numberOfLines={1} style={{ flex: 1 }}>{c.emoji} {c.title}</Text>
                <Text variant="dim">{c.daysLeft}d left</Text>
              </Row>
              <View style={st.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(c.progress * 100) }}>
                <View style={[st.fill, { width: `${c.progress * 100}%` }]} />
              </View>
            </View>
          ))}
        </View>
      )}
      {suggestions.length > 0 && (
        <View style={st.railBlock}>
          <RailHead title="Suggested athletes" href="/search" />
          {suggestions.map(u => {
            const on = followed.has(u.id)
            return (
              <Row key={u.id} gap={3}>
                <Pressable onPress={() => router.push(`/u/${u.username}`)} accessibilityLabel={`${u.name}'s profile`}>
                  <Avatar src={u.avatar} size="sm" />
                </Pressable>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text variant="small" weight="medium" numberOfLines={1}>{u.name}</Text>
                  <Text variant="dim" numberOfLines={1}>{u.sport}</Text>
                </View>
                <Button size="sm" variant={on ? 'secondary' : 'primary'} onPress={() => toggleFollow(u.id)}>
                  {on ? 'Following' : 'Follow'}
                </Button>
              </Row>
            )
          })}
        </View>
      )}
    </>
  )

  return (
    <Screen aside={aside} style={{ gap: 0 }}>
      <AppHeader title="Home" />

      {posts.length === 0 ? (
        <View style={st.end}>
          <Text weight="semibold">Follow athletes to build your feed</Text>
          <Link href="/search" style={st.link}>Find athletes in Explore</Link>
        </View>
      ) : (
        <>
          {posts.map(p => <Post key={p.id} post={p} me={me} />)}
          <View style={st.end}>
            <Text weight="semibold">You&apos;re caught up</Text>
            <Link href="/search" style={st.link}>Discover more in Explore</Link>
          </View>
        </>
      )}
    </Screen>
  )
}

function RailHead({ title, href }) {
  return (
    <Row justify="space-between">
      <Text variant="overline">{title}</Text>
      <Link href={href} style={st.link}>See all</Link>
    </Row>
  )
}

const st = StyleSheet.create({
  end: { alignItems: 'center', gap: space[1], paddingVertical: space[8] },
  link: { fontSize: 13, color: colors.textMuted, textDecorationLine: 'underline' },
  railBlock: {
    gap: space[4], padding: space[4], borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderStrong, backgroundColor: colors.bgElevated,
  },
  track: { height: 4, borderRadius: radius.pill, backgroundColor: colors.surface2, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.accent },
})
