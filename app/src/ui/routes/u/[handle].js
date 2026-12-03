import { useCallback, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Link, Redirect, router, useLocalSearchParams } from 'expo-router'
import { Avatar, Badge, Button, Card, EmptyState, Icon, IconButton, Post, Row, Screen, SportIcon, Stat, Text, Toast } from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { tierFromDots, UNRANKED } from 'shared/domain/ranking'
import { topAchievements } from 'shared/domain/achievements'
import { WEEKDAYS } from 'shared/domain/catalog'
import { nextDateOf, plannedIds } from 'shared/domain/plan'
import { colors, fs, fw, radius, space } from '@/ui/theme'

async function loadAthlete(handle) {
  const [me, person, workouts, posts] = await Promise.all([
    api.getMe(), api.getUser(handle), api.getUserWorkouts(handle), api.getUserPosts(handle),
  ])
  return { me, person, workouts, posts }
}

export default function UserScreen() {
  const handle = String(useLocalSearchParams().handle || '').replace(/^@/, '')
  // The loader depends on the URL param, so memoize it per handle (useLoad needs a stable function).
  const { data } = useLoad(useCallback(() => loadAthlete(handle), [handle]))

  const [picking, setPicking] = useState(null) // workout index waiting for a weekday
  const [toast, setToast] = useState('')

  if (!data) return <Screen />
  const { me, person, workouts, posts } = data
  const tier = person?.dots ? tierFromDots(person.dots) : UNRANKED

  // Copy = an imported routine (attribution kept) planned every <weekday> from the next one on.
  async function copyTo(workout, dayId) {
    const { id: _id, ...rest } = workout
    const routine = await api.saveRoutine({ ...rest, notes: '', from: { name: person.name, username: person.username }, exercises: rest.exercises.map(({ id: _x, ...x }) => x) })
    const date = nextDateOf(dayId, new Date())
    const plan = await api.getPlan()
    await api.setPlannedRoutines(date, [...plannedIds(plan, date), routine.id], 'series')
    setPicking(null)
    setToast(`Copied to ${WEEKDAYS.find(d => d.id === dayId).long}`)
    setTimeout(() => setToast(''), 2400)
  }

  // UserLink always points to /u/<handle>; my own handle belongs on the Profile tab.
  if (person && person.id === me.id) return <Redirect href="/profile" />

  return (
    <View style={{ flex: 1 }}>
      <Screen style={{ gap: space[5] }}>
        <Row gap={3}>
          <IconButton icon="back" label="Back" variant="filled" onPress={() => router.back()} />
          <Text variant="overline">Athlete</Text>
        </Row>

        {!person ? (
          <EmptyState icon="search-outline" title="No such athlete" description={`Nobody here goes by @${handle}.`} />
        ) : (
          <Profile person={person} me={me} workouts={workouts} posts={posts} tier={tier} picking={picking} setPicking={setPicking} copyTo={copyTo} />
        )}
      </Screen>

      {!!toast && (
        <Toast>
          {toast} · <Link href="/journal?tab=saved&view=plan" style={{ color: colors.bg, fontWeight: fw.bold }}>View plan ›</Link>
        </Toast>
      )}
    </View>
  )
}

function Profile({ person, me, workouts, posts, tier, picking, setPicking, copyTo }) {
  const awards = topAchievements(person)

  return (
    <>
      <Card padding="lg" style={{ gap: space[5] }}>
        <Avatar src={person.avatar} size="xl" ring="accent" />
        <View style={{ gap: space[2] }}>
          <Text variant="h1">{person.name}</Text>
          <Text variant="muted" color={colors.textDim}>@{person.username}{person.sport ? ` · ${person.sport}` : ''}</Text>
          {!!person.bio && <Text color={colors.textMuted}>{person.bio}</Text>}
        </View>

        <Row gap={3} style={[st.rank, { backgroundColor: tier.color + '1f', borderColor: tier.color + '59' }]}>
          <Icon name={tier.icon} size={32} color={colors.text} />
          <View style={{ flex: 1, gap: space[1] }}>
            <Text weight="bold" color={tier.color}>{tier.label} {tier.division}</Text>
            <Text variant="dim">{person.dots ? `${tier.dots} DOTS` : 'No ranked lifts yet'}</Text>
          </View>
          <Link href="/explore?tab=rankeds" style={[st.rankLink, { color: tier.color }]}>Leaderboard ›</Link>
        </Row>

        {awards.length > 0 && (
          <Row gap={1} wrap>
            {awards.map(a => <Badge key={a.id} tone="accent" icon={a.icon}>{a.earnedLabel}</Badge>)}
          </Row>
        )}

        <Row justify="space-around" style={st.stats}>
          <Stat value={person.workouts ?? person.stats?.workouts ?? '—'} label="workouts" />
          <Stat value={person.streak ?? person.stats?.streakDays ?? '—'} label="day streak" />
          <Stat value={person.points?.toLocaleString() ?? '—'} label="points" />
        </Row>
      </Card>

      {/* Their routine, copyable into my week */}
      <View style={{ gap: space[3] }}>
        <Text variant="overline" color={colors.textMuted}>Workouts</Text>
        {workouts.map((w, i) => (
          <Card key={w.id + i} padding="md">
            <Row gap={3} wrap>
              <SportIcon sport={w.sport} size="md" />
              <View style={{ flex: 1 }}>
                <Text weight="semibold">{w.title}</Text>
                <Text variant="dim">{w.exercises.length} exercises · {w.durationMin} min</Text>
              </View>
              <Button size="sm" onPress={() => setPicking(picking === i ? null : i)}>
                {picking === i ? 'Cancel' : 'Copy workout'}
              </Button>
            </Row>

            <View>
              {w.exercises.map((ex, j) => (
                <Row key={ex.id} gap={3} justify="space-between" style={[st.ex, j === w.exercises.length - 1 && { borderBottomWidth: 0 }]}>
                  <Text variant="small" style={{ flex: 1 }} numberOfLines={1}>{ex.name}</Text>
                  <Text variant="muted" color={colors.textDim} style={st.num}>{ex.sets} × {ex.reps}</Text>
                </Row>
              ))}
            </View>

            {picking === i && (
              <Row wrap style={st.days}>
                <Text variant="overline">Copy to</Text>
                {WEEKDAYS.map(d => (
                  <Pressable key={d.id} style={st.dayBtn} onPress={() => copyTo(w, d.id)} accessibilityRole="button">
                    <Text variant="dim" weight="semibold" color={colors.textMuted}>{d.label}</Text>
                  </Pressable>
                ))}
              </Row>
            )}
          </Card>
        ))}
      </View>

      {/* Their posts */}
      <View style={{ gap: space[3] }}>
        <Text variant="overline" color={colors.textMuted}>Posts</Text>
        {posts.map(p => <Post key={p.id} post={p} me={me} />)}
        {!posts.length && (
          <EmptyState icon="mail-open-outline" title="Nothing posted yet" description={`${person.name} hasn't shared a session here.`} />
        )}
      </View>
    </>
  )
}

const st = StyleSheet.create({
  rank: { paddingVertical: space[3], paddingHorizontal: space[4], borderWidth: 1, borderRadius: radius.md },
  rankLink: { fontSize: fs.xs, fontWeight: fw.semibold },
  stats: { paddingTop: space[4], borderTopWidth: 1, borderTopColor: colors.border },
  ex: { paddingVertical: space[1], borderBottomWidth: 1, borderBottomColor: colors.border },
  num: { fontVariant: ['tabular-nums'] },
  days: { paddingTop: space[3], borderTopWidth: 1, borderTopColor: colors.border },
  dayBtn: { paddingVertical: 3, paddingHorizontal: space[3], borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill },
})
