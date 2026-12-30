import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import { Link } from 'expo-router'
import Avatar from '@/ui/components/base/Avatar'
import Button from '@/ui/components/base/Button'
import EmptyState from '@/ui/components/base/EmptyState'
import HitArea from '@/ui/components/base/HitArea'
import Icon from '@/ui/components/base/Icon'
import IconButton from '@/ui/components/base/IconButton'
import Row from '@/ui/components/base/Row'
import SectionTitle from '@/ui/components/base/SectionTitle'
import Select from '@/ui/components/base/Select'
import Text from '@/ui/components/base/Text'
import Post from '@/ui/components/organisms/Post'
import { useDiscover } from '@/ui/hooks/useDiscover'
import { useT } from '@/ui/i18n'
import { fs, radius, space, makeStyles, useColors, rem } from '@/ui/theme'

// Discover segment of Explore (brief §5.3–5.4): search + Sport/Exercise selects → athletes to follow, then posts as on Home.
// Props: data (useExplore: latest, suggestions, me), showMore (null = no more posts)
export default function DiscoverTab({ data, showMore }) {
  const colors = useColors()
  const st = useSt()
  const t = useT()
  const d = useDiscover(data)
  return (
    <>
      <View style={st.discoverTab__search}>
        <Icon name="search-outline" size="md" tone="dim" />
        <TextInput
          value={d.query}
          onChangeText={d.setQuery}
          placeholder={d.searchPlaceholder}
          placeholderTextColor={colors.textDim}
          accessibilityLabel={d.searchLabel}
          style={st.discoverTab__input}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {!!d.query && <IconButton icon="close" label={d.clearLabel} size="sm" onPress={d.clear} />}
      </View>

      <Row gap={2} wrap>
        <Select label={d.sportLabel} options={d.sports} />
        {!!d.exercises && <Select label={d.exerciseLabel} options={d.exercises} />}
      </Row>

      {d.people.length > 0 && (
        <View style={st.discoverTab__section}>
          <SectionTitle>{d.peopleTitle}</SectionTitle>
          {d.people.map(u => (
            <Row key={u.id} gap={3}>
              <Link href={u.href} asChild>
                <Pressable accessibilityLabel={t('common.profileOf', { name: u.name })}>
                  <HitArea y={space[2]} x={space[2]} />
                  <Avatar src={u.avatar} size="sm" />
                </Pressable>
              </Link>
              <View style={st.discoverTab__info}>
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
      )}

      <View>
        <SectionTitle>{d.postsTitle}</SectionTitle>
        {d.posts.map(p => (
          <Post key={p.id} post={p} me={data.me} />
        ))}
      </View>

      {d.empty && (
        <EmptyState icon="search-outline" title={d.emptyTitle} description={d.emptyText}>
          {!!d.reset && (
            <Button variant="secondary" size="sm" onPress={d.reset}>
              {d.resetLabel}
            </Button>
          )}
        </EmptyState>
      )}

      {!!showMore && (
        <Row justify="center">
          <Button variant="secondary" size="sm" onPress={showMore}>
            {t('post.showMore')}
          </Button>
        </Row>
      )}
    </>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    discoverTab__search: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      backgroundColor: colors.surface2,
      borderRadius: radius.md,
      paddingHorizontal: space[3],
      minHeight: rem(2.75),
    },
    discoverTab__input: { flex: 1, paddingVertical: space[3], color: colors.text, fontSize: fs.md },
    discoverTab__section: {
      gap: space[3],
      paddingVertical: space[4],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    discoverTab__info: { flex: 1, minWidth: 0 },
  }),
)
