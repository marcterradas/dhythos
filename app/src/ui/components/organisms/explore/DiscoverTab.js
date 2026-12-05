import { Image, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import Avatar from '@/ui/components/base/Avatar'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import Icon from '@/ui/components/base/Icon'
import IconButton from '@/ui/components/base/IconButton'
import RankEmblem from '@/ui/components/base/RankEmblem'
import Row from '@/ui/components/base/Row'
import SportIcon from '@/ui/components/base/SportIcon'
import Text from '@/ui/components/base/Text'
import EmptyState from '@/ui/components/base/EmptyState'
import SectionTitle from '@/ui/components/base/SectionTitle'
import ExerciseModal from '@/ui/components/organisms/ExerciseModal'
import { useDiscover } from '@/ui/hooks/useDiscover'
import { EXERCISE_MEDIA_CREDIT } from 'shared/domain/catalog'
import { fs, radius, space, makeStyles, useColors, rem } from '@/ui/theme'

// Discover segment of Explore (brief §5.3–5.4): search across every kind, kind chips, and when idle
// the Rankeds teaser, trending tags and curated lists. Hairline sections, no boxed cards.
// Props: data (useExplore), onTab(id)
export default function DiscoverTab({ data, onTab }) {
  const colors = useColors()
  const st = useSt()
  const d = useDiscover(data, onTab)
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

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
        {d.chips.map(c => (
          <Chip key={c.id} size="sm" active={c.active} onPress={c.onPress}>
            {c.label}
          </Chip>
        ))}
      </ScrollView>

      {d.idle && (
        <>
          <View style={st.discoverTab__section}>
            <SectionTitle action={d.rankedsAction} onAction={d.toRankeds}>
              {d.topTitle}
            </SectionTitle>
            {d.top.map(u => (
              <View key={u.id} style={[st.discoverTab__leader, u.me && st['discoverTab__leader--me']]}>
                <View style={st.discoverTab__pos}>
                  <Text weight="bold" tone="dim" align="center">
                    {u.pos}
                  </Text>
                </View>
                <Avatar src={u.avatar} size="sm" />
                <Text weight="medium" fill numberOfLines={1}>
                  {u.name}
                </Text>
                <RankEmblem tier={u.tier} size="xs" />
                <Text variant="dim">{u.pts}</Text>
              </View>
            ))}
            <Text variant="dim" align="center">
              {d.myRank}
            </Text>
          </View>

          <View style={st.discoverTab__section}>
            <SectionTitle>{d.trendingTitle}</SectionTitle>
            <Row wrap>
              {d.trending.map(tr => (
                <Chip key={tr.tag} size="sm" onPress={tr.onPress}>
                  {tr.tag}
                </Chip>
              ))}
            </Row>
          </View>
        </>
      )}

      {!d.idle && !d.nothing && <Text variant="muted">{d.resultsLabel}</Text>}
      {d.nothing && <EmptyState icon="search-outline" title={d.nothingTitle} description={d.nothingText} />}

      {d.sections.map(s => (
        <View key={s.id} style={st.discoverTab__section}>
          <SectionTitle action={s.seeAll ? d.seeAll : null} onAction={s.seeAll}>
            {s.label}
          </SectionTitle>
          {s.credit && <Text variant="dim">{EXERCISE_MEDIA_CREDIT}</Text>}
          {s.rows.map(r => (
            <Pressable
              key={r.key}
              onPress={r.onPress}
              disabled={!r.onPress}
              style={({ pressed }) => [st.discoverTab__result, pressed && st['discoverTab__result--pressed']]}
            >
              {!!r.image && <Image source={r.image} style={st.discoverTab__thumb} />}
              {!r.image && !!r.avatar && <Avatar src={r.avatar} size="md" />}
              {!r.image && !r.avatar && !!r.sport && <SportIcon sport={r.sport} size="md" />}
              {!r.image && !r.avatar && !r.sport && (
                <View style={st.discoverTab__glyph}>
                  <Icon name={r.icon ?? 'barbell-outline'} tone="muted" />
                </View>
              )}
              <View style={st.discoverTab__info}>
                <Text weight="semibold" numberOfLines={1}>
                  {r.title}
                </Text>
                <Text variant="dim" numberOfLines={1}>
                  {r.sub}
                </Text>
                {!!r.text && (
                  <Text variant="muted" numberOfLines={2}>
                    {r.text}
                  </Text>
                )}
              </View>
              {!!r.action && (
                <Button size="sm" variant={r.action.done ? 'secondary' : 'primary'} onPress={r.action.onPress}>
                  {r.action.label}
                </Button>
              )}
            </Pressable>
          ))}
        </View>
      ))}

      <ExerciseModal exercise={d.openExercise} onClose={d.closeExercise} />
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
    discoverTab__leader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      paddingVertical: space[2],
      paddingHorizontal: space[2],
      borderRadius: radius.md,
    },
    'discoverTab__leader--me': { backgroundColor: colors.accentSoft },
    discoverTab__pos: { width: rem(1.25) },
    discoverTab__info: { flex: 1, minWidth: 0, gap: rem(0.125) },
    discoverTab__result: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      paddingVertical: space[2],
      minHeight: rem(3.5),
    },
    'discoverTab__result--pressed': { opacity: 0.7 },
    discoverTab__thumb: {
      width: rem(3.5),
      height: rem(3.5),
      borderRadius: radius.md,
      backgroundColor: colors.surface2,
    },
    discoverTab__glyph: {
      width: rem(2.5),
      height: rem(2.5),
      borderRadius: radius.md,
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
)
