import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Link, router } from 'expo-router'
import { AppHeader, Avatar, Button, Post, Row, Screen, Text } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { colors, radius, space } from '@/ui/theme'

async function loadHome() {
  const [me, posts, suggestions] = await Promise.all([api.getMe(), api.getFeed(), api.getSuggestions()])
  return { me, posts, suggestions: suggestions.slice(0, 4) }
}

// Home = timeline of followed athletes' activity posts, newest first.
// No stories, no challenges, no dashboard cards, no review queue (that's Explore).
// Right rail (wide screens only): suggested athletes.
export default function HomeScreen() {
  const { data } = useLoad(loadHome)
  // ponytail: follow is local state until the API has followUser().
  const [followed, setFollowed] = useState(() => new Set())

  if (!data) return <Screen><AppHeader title="Home" /></Screen>
  const { me, posts, suggestions } = data
  const toggleFollow = id => setFollowed(prev => {
    const next = new Set(prev)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })

  const aside = suggestions.length > 0 && (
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
})
