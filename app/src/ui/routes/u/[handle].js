import { Pressable, StyleSheet, View } from 'react-native'
import { Redirect, router } from 'expo-router'
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  IconButton,
  Loading,
  Post,
  RankShelf,
  Row,
  Screen,
  SportIcon,
  Stat,
  Text,
  Toast,
} from '@/ui/components'
import { useAthlete } from '@/ui/hooks/useAthlete'
import { WEEKDAYS } from 'shared/domain/catalog'
import { radius, space, makeStyles, rem } from '@/ui/theme'
import { weekdayName } from '@/ui/format'
import { useT } from '@/ui/i18n'

export default function UserScreen() {
  const t = useT()
  const a = useAthlete()

  if (a.loading)
    return (
      <Screen>
        <Loading error={a.error} onRetry={a.retry} />
      </Screen>
    )

  // UserLink always points to /u/<handle>; my own handle belongs on the Profile tab.
  if (a.isMe) return <Redirect href="/profile" />

  return (
    <View style={{ flex: 1 }}>
      <Screen style={{ gap: space[5] }}>
        <Row gap={3}>
          <IconButton icon="back" label={t('common.back')} variant="filled" onPress={() => router.back()} />
          <Text variant="overline">{t('athlete.overline')}</Text>
        </Row>

        {!a.person ? (
          <EmptyState
            icon="search-outline"
            title={t('athlete.notFound')}
            description={t('athlete.notFoundText', { handle: a.handle })}
          />
        ) : (
          <Profile a={a} />
        )}
      </Screen>

      <Toast message={a.toast} action={t('athlete.viewPlan')} href="/journal?saved=plan" />
      <Toast message={a.saveError} />
    </View>
  )
}

function Profile({ a }) {
  const { person, me, workouts, posts, shelf, awards, picking, setPicking, copyTo } = a
  const st = useSt()
  const t = useT()

  return (
    <>
      <Card padding="lg">
        <Avatar src={person.avatar} size="xl" ring="accent" />
        <View style={{ gap: space[2] }}>
          <Text variant="h1">{person.name}</Text>
          <Text variant="muted" tone="dim">
            {a.subtitle}
          </Text>
          {!!person.bio && <Text tone="muted">{person.bio}</Text>}
        </View>
        <Row>
          <Button variant={a.followVariant} onPress={a.toggleFollow}>
            {t(a.followKey)}
          </Button>
        </Row>

        <RankShelf shelf={shelf} />

        {awards.length > 0 && (
          <Row gap={1} wrap>
            {awards.map(w => (
              <Badge key={w.id} tone="accent" icon={w.icon}>
                {w.earnedLabel}
              </Badge>
            ))}
          </Row>
        )}

        <View style={st.userProfile__stats}>
          <Stat value={person.stats.followers} label={t('profile.followers')} />
          <Stat value={person.stats.following} label={t('profile.following')} />
        </View>
      </Card>

      {/* Their routines, copyable into my week */}
      {workouts.length > 0 && (
        <View style={{ gap: space[3] }}>
          <Text variant="overline" tone="muted">
            {t('athlete.workouts')}
          </Text>
          {workouts.map((w, i) => (
            <Card key={w.id + i} padding="md">
              <Row gap={3} wrap>
                <SportIcon sport={w.sport} size="md" />
                <View style={{ flex: 1 }}>
                  <Text weight="semibold">{w.title}</Text>
                  <Text variant="dim">
                    {t('count.exercises', { count: w.exercises.length })} ·{' '}
                    {t('count.minutes', { count: w.durationMin })}
                  </Text>
                </View>
                <Button size="sm" onPress={() => setPicking(picking === i ? null : i)}>
                  {t(picking === i ? 'common.cancel' : 'athlete.copy')}
                </Button>
              </Row>

              <View>
                {w.exercises.map((ex, j) => (
                  <View
                    key={ex.id}
                    style={[
                      st.userProfile__exercise,
                      j === w.exercises.length - 1 && st['userProfile__exercise--last'],
                    ]}
                  >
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
                <View style={st.userProfile__days}>
                  <Text variant="overline">{t('athlete.copyTo')}</Text>
                  {WEEKDAYS.map(d => (
                    <Pressable
                      key={d.id}
                      style={st.userProfile__day}
                      onPress={() => copyTo(w, d.id)}
                      accessibilityRole="button"
                    >
                      <Text variant="dim" weight="semibold" tone="muted">
                        {weekdayName(d.id, 'short')}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </Card>
          ))}
        </View>
      )}

      {/* Their posts */}
      {a.hidden ? (
        <EmptyState icon="lock-closed-outline" title={t('athlete.private')} description={a.hiddenText} />
      ) : (
        <View style={{ gap: space[3] }}>
          <Text variant="overline" tone="muted">
            {t('athlete.posts')}
          </Text>
          {posts.map(p => (
            <Post key={p.id} post={p} me={me} />
          ))}
          {!posts.length && (
            <EmptyState
              icon="mail-open-outline"
              title={t('athlete.noPosts')}
              description={t('athlete.noPostsText', { name: person.name })}
            />
          )}
          {!!a.showMore && (
            <Row justify="center">
              <Button variant="secondary" size="sm" onPress={a.showMore}>
                {t('post.showMore')}
              </Button>
            </Row>
          )}
        </View>
      )}
    </>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    userProfile__stats: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      gap: space[2],
      paddingTop: space[4],
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    userProfile__exercise: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: space[3],
      paddingVertical: space[1],
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    'userProfile__exercise--last': { borderBottomWidth: 0 },
    userProfile__days: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: space[2],
      paddingTop: space[3],
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    userProfile__day: {
      paddingVertical: rem(0.1875),
      paddingHorizontal: space[3],
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.pill,
    },
  }),
)
