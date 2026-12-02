import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Link } from 'expo-router'
import { AppHeader, Card, Post, ProgressRing, ReviewCard, Row, Screen, StoriesRow, StoryViewer, Text } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { weekStrip } from 'shared/domain/journal'
import { colors, fs, sport, space } from '@/ui/theme'

async function loadHome() {
  const [me, stories, posts, quote, entries, queue] = await Promise.all([
    api.getMe(), api.getStories(), api.getFeed(), api.getQuote(), api.getJournal(), api.getReviewQueue(),
  ])
  return {
    me, stories, posts, quote,
    week: weekStrip(entries, new Date()),
    // Only lifts from athletes you follow interrupt the feed; the rest live in Explore.
    reviews: queue.filter(s => s.athlete.followed && !s.myVote),
  }
}

// ponytail: the desktop aside (Challenges, Your reviews, FollowSuggestionsForYou) is dropped —
// it was hidden below 960px and Screen caps at 720. Upgrade: render it under the week card if wanted.
export default function HomeScreen() {
  const { data, reload } = useLoad(loadHome)
  // Index of the story being viewed, or null when the viewer is closed.
  const [openStory, setOpenStory] = useState(null)

  if (!data) return <Screen><AppHeader /></Screen>

  const { me, stories, posts, quote, week, reviews } = data
  const { weeklyDone, weeklyGoal, streakDays, minutesThisWeek } = me.stats
  const vote = async (id, verdict) => { await api.voteReview(id, verdict); reload() }

  return (
    <Screen>
      <AppHeader />

      <View style={st.storiesBar}>
        <StoriesRow stories={stories} showAdd onOpen={setOpenStory} />
      </View>

      {openStory !== null && (
        <StoryViewer stories={stories} startIndex={openStory} onClose={() => setOpenStory(null)} />
      )}

      <Card padding="md" style={{ gap: 0 }}>
        <Row gap={4}>
          <ProgressRing value={weeklyDone / weeklyGoal} size={64} stroke={6}>
            <Text variant="small" weight="bold">{weeklyDone}/{weeklyGoal}</Text>
          </ProgressRing>
          <View style={st.weekRight}>
            <Row>
              {week.map(d => (
                <View key={d.key} style={st.wday}>
                  <View style={[st.dot, d.entry && { backgroundColor: sport[d.entry.sport], borderColor: 'transparent' }]} />
                  <Text variant="dim" style={{ fontSize: 10 }}>{d.label[0]}</Text>
                </View>
              ))}
            </Row>
            <Text variant="dim" color={colors.textMuted}>🔥 {streakDays} day streak · ⏱ {minutesThisWeek} min this week</Text>
          </View>
          <Link href="/journal" style={st.link}>Journal ›</Link>
        </Row>
        <Text variant="dim" style={st.quote}>“{quote}”</Text>
      </Card>

      <View style={st.feed}>
        {reviews.map(s => (
          <ReviewCard key={s.id} sub={s} onVote={vote} reason={`You follow ${s.athlete.name} — their lift needs verifying`} />
        ))}
        {posts.map(p => <Post key={p.id} post={p} me={me} />)}
      </View>
    </Screen>
  )
}

const st = StyleSheet.create({
  storiesBar: { marginHorizontal: -space[4], paddingHorizontal: space[4], borderBottomWidth: 1, borderBottomColor: colors.border },
  weekRight: { flex: 1, minWidth: 0, gap: space[2] },
  wday: { alignItems: 'center', gap: 3 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border },
  link: { fontSize: fs.xs, color: colors.accent },
  quote: {
    marginTop: space[3], paddingTop: space[3], borderTopWidth: 1, borderTopColor: colors.border,
    fontStyle: 'italic',
  },
  feed: { gap: space[4], marginTop: space[2] },
})
