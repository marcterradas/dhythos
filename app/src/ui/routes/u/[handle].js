import { useCallback, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Redirect, router, useLocalSearchParams } from 'expo-router'
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  IconButton,
  Post,
  RankShelf,
  Row,
  Screen,
  SportIcon,
  Stat,
  Text,
  Toast,
} from '@/ui/components'
import { useLoad } from '@/ui/hooks/useLoad'
import { api } from '@/api'
import { rankShelf } from '@/ui/hooks/useRankShelf'
import { topAchievements } from 'shared/domain/achievements'
import { WEEKDAYS } from 'shared/domain/catalog'
import { nextDateOf, plannedIds } from 'shared/domain/plan'
import { colors, radius, space } from '@/ui/theme'

async function loadAthlete(handle) {
  const [me, person, workouts, posts, board] = await Promise.all([
    api.getMe(),
    api.getUser(handle),
    api.getUserWorkouts(handle),
    api.getUserPosts(handle),
    api.getBoardEntries(),
  ])
  return { me, person, workouts, posts, shelf: person ? rankShelf(board, person.id, false) : null }
}

export default function UserScreen() {
  const handle = String(useLocalSearchParams().handle || '').replace(/^@/, '')
  // The loader depends on the URL param, so memoize it per handle (useLoad needs a stable function).
  const { data } = useLoad(useCallback(() => loadAthlete(handle), [handle]))

  const [picking, setPicking] = useState(null) // workout index waiting for a weekday
  const [toast, setToast] = useState('')

  if (!data) return <Screen />
  const { me, person, workouts, posts, shelf } = data

  // Copy = an imported routine (attribution kept) planned every <weekday> from the next one on.
  async function copyTo(workout, dayId) {
    const { id: _id, ...rest } = workout
    const routine = await api.saveRoutine({
      ...rest,
      notes: '',
      from: { name: person.name, username: person.username },
      exercises: rest.exercises.map(({ id: _x, ...x }) => x),
    })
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
          <Profile
            person={person}
            me={me}
            workouts={workouts}
            posts={posts}
            shelf={shelf}
            picking={picking}
            setPicking={setPicking}
            copyTo={copyTo}
          />
        )}
      </Screen>

      <Toast message={toast} action="View plan" href="/journal?tab=saved&view=plan" />
    </View>
  )
}

function Profile({ person, me, workouts, posts, shelf, picking, setPicking, copyTo }) {
  const awards = topAchievements({ ...person, bestTier: shelf.bestTier })

  return (
    <>
      <Card padding="lg">
        <Avatar src={person.avatar} size="xl" ring="accent" />
        <View style={{ gap: space[2] }}>
          <Text variant="h1">{person.name}</Text>
          <Text variant="muted" tone="dim">
            @{person.username}
            {person.sport ? ` · ${person.sport}` : ''}
          </Text>
          {!!person.bio && <Text tone="muted">{person.bio}</Text>}
        </View>

        <RankShelf shelf={shelf} />

        {awards.length > 0 && (
          <Row gap={1} wrap>
            {awards.map(a => (
              <Badge key={a.id} tone="accent" icon={a.icon}>
                {a.earnedLabel}
              </Badge>
            ))}
          </Row>
        )}

        <View style={st.stats}>
          <Stat value={person.workouts ?? person.stats?.workouts ?? '—'} label="workouts" />
          <Stat value={person.streak ?? person.stats?.streakDays ?? '—'} label="day streak" />
        </View>
      </Card>

      {/* Their routine, copyable into my week */}
      <View style={{ gap: space[3] }}>
        <Text variant="overline" tone="muted">
          Workouts
        </Text>
        {workouts.map((w, i) => (
          <Card key={w.id + i} padding="md">
            <Row gap={3} wrap>
              <SportIcon sport={w.sport} size="md" />
              <View style={{ flex: 1 }}>
                <Text weight="semibold">{w.title}</Text>
                <Text variant="dim">
                  {w.exercises.length} exercises · {w.durationMin} min
                </Text>
              </View>
              <Button size="sm" onPress={() => setPicking(picking === i ? null : i)}>
                {picking === i ? 'Cancel' : 'Copy workout'}
              </Button>
            </Row>

            <View>
              {w.exercises.map((ex, j) => (
                <View key={ex.id} style={[st.ex, j === w.exercises.length - 1 && { borderBottomWidth: 0 }]}>
                  <Text variant="small" fill numberOfLines={1}>
                    {ex.name}
                  </Text>
                  <Text variant="muted" tone="dim">
                    {ex.sets} × {ex.reps}
                  </Text>
                </View>
              ))}
            </View>

            {picking === i && (
              <View style={st.days}>
                <Text variant="overline">Copy to</Text>
                {WEEKDAYS.map(d => (
                  <Pressable key={d.id} style={st.dayBtn} onPress={() => copyTo(w, d.id)} accessibilityRole="button">
                    <Text variant="dim" weight="semibold" tone="muted">
                      {d.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </Card>
        ))}
      </View>

      {/* Their posts */}
      <View style={{ gap: space[3] }}>
        <Text variant="overline" tone="muted">
          Posts
        </Text>
        {posts.map(p => (
          <Post key={p.id} post={p} me={me} />
        ))}
        {!posts.length && (
          <EmptyState
            icon="mail-open-outline"
            title="Nothing posted yet"
            description={`${person.name} hasn't shared a session here.`}
          />
        )}
      </View>
    </>
  )
}

const st = StyleSheet.create({
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    gap: space[2],
    paddingTop: space[4],
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  ex: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    paddingVertical: space[1],
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  days: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: space[2],
    paddingTop: space[3],
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dayBtn: {
    paddingVertical: 3,
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
  },
})
