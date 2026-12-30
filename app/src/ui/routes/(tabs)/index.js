import { Fragment } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { Link } from 'expo-router'
import { AppHeader, Avatar, Button, HitArea, Loading, Post, Row, Screen, SectionTitle, Text } from '@/ui/components'
import { useHome } from '@/ui/hooks/useHome'
import { useT } from '@/ui/i18n'
import { radius, space, makeStyles } from '@/ui/theme'

// Home = timeline of my posts and those of the athletes I follow, newest first, with a suggested-athletes card after a random 3rd–6th post.
export default function HomeScreen() {
  const st = useSt()
  const { loading, error, retry, me, posts, showMore, suggestions, suggestAfter } = useHome()
  const t = useT()
  if (loading)
    return (
      <Screen header={<AppHeader title={t('nav.home')} brand />}>
        <Loading error={error} onRetry={retry} />
      </Screen>
    )

  const suggested = suggestions.length > 0 && (
    <View style={st.home__suggestions}>
      <SectionTitle action={t('common.seeAll')} href="/explore">
        {t('home.suggested')}
      </SectionTitle>
      {suggestions.map(u => (
        <Row key={u.id} gap={3}>
          <Link href={u.href} asChild>
            <Pressable accessibilityLabel={t('common.profileOf', { name: u.name })}>
              <HitArea y={space[2]} x={space[2]} />
              <Avatar src={u.avatar} size="sm" />
            </Pressable>
          </Link>
          <View style={st.home__suggestionInfo}>
            <Text variant="small" weight="medium" numberOfLines={1}>
              {u.name}
            </Text>
            <Text variant="dim" numberOfLines={1}>
              {u.primarySport ? t(`sport.${u.primarySport}`) : `@${u.username}`}
            </Text>
          </View>
          <Button size="sm" variant={u.followVariant} onPress={u.toggle}>
            {t(u.followKey)}
          </Button>
        </Row>
      ))}
    </View>
  )

  return (
    <Screen style={{ gap: 0 }} header={<AppHeader title={t('nav.home')} brand />}>
      <View style={st.home__compose}>
        <Button variant="secondary" size="sm" href="/post/new">
          {t('compose.open')}
        </Button>
      </View>
      {posts.map((p, i) => (
        <Fragment key={p.id}>
          <Post post={p} me={me} />
          {i === suggestAfter && suggested}
        </Fragment>
      ))}
      {posts.length === 0 && suggested}
      <View style={st.home__end}>
        {showMore ? (
          <Button variant="secondary" size="sm" onPress={showMore}>
            {t('post.showMore')}
          </Button>
        ) : (
          <>
            <Text weight="semibold">{t(posts.length ? 'home.caughtUp' : 'home.emptyFeed')}</Text>
            <Button variant="secondary" size="sm" href="/explore">
              {t(posts.length ? 'home.discoverMore' : 'home.findAthletes')}
            </Button>
          </>
        )}
      </View>
    </Screen>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    home__compose: { alignItems: 'flex-end' },
    home__end: { alignItems: 'center', gap: space[3], paddingVertical: space[8] },
    home__suggestionInfo: { flex: 1, minWidth: 0 },
    home__suggestions: {
      gap: space[4],
      padding: space[4],
      marginVertical: space[4],
      borderRadius: radius.md,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.borderStrong,
      backgroundColor: colors.bgElevated,
    },
  }),
)
