import { Image, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import Avatar from '@/ui/components/atoms/Avatar'
import Button from '@/ui/components/atoms/Button'
import Chip from '@/ui/components/atoms/Chip'
import Icon from '@/ui/components/atoms/Icon'
import IconButton from '@/ui/components/atoms/IconButton'
import RankEmblem from '@/ui/components/atoms/RankEmblem'
import Row from '@/ui/components/atoms/Row'
import SportIcon from '@/ui/components/atoms/SportIcon'
import Text from '@/ui/components/atoms/Text'
import EmptyState from '@/ui/components/molecules/EmptyState'
import SectionTitle from '@/ui/components/molecules/SectionTitle'
import ExerciseModal from '@/ui/components/organisms/ExerciseModal'
import { useDiscover } from '@/ui/hooks/useDiscover'
import { EXERCISE_MEDIA_CREDIT } from 'shared/domain/catalog'
import { colors, fs, radius, space } from '@/ui/theme'

// Discover segment of Explore (brief §5.3–5.4): search across every kind, kind chips, and when idle
// the Rankeds teaser, trending tags and curated lists. Hairline sections, no boxed cards.
// Props: data (useExplore), onTab(id)
export default function DiscoverTab({ data, onTab }) {
  const d = useDiscover(data, onTab)
  return (
    <>
      <View style={st.search}>
        <Icon name="search-outline" size="md" tone="dim" />
        <TextInput
          value={d.query}
          onChangeText={d.setQuery}
          placeholder="Search people, workouts, exercises…"
          placeholderTextColor={colors.textDim}
          accessibilityLabel="Search"
          style={st.input}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {!!d.query && <IconButton icon="close" label="Clear" size="sm" onPress={d.clear} />}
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
          <View style={st.section}>
            <SectionTitle action="Rankeds" onAction={d.toRankeds}>
              {d.topTitle}
            </SectionTitle>
            {d.top.map(u => (
              <View key={u.id} style={[st.lead, u.me && st.me]}>
                <View style={st.pos}>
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

          <View style={st.section}>
            <SectionTitle>Trending</SectionTitle>
            <Row wrap>
              {d.trending.map(t => (
                <Chip key={t.tag} size="sm" onPress={t.onPress}>
                  {t.tag}
                </Chip>
              ))}
            </Row>
          </View>
        </>
      )}

      {!d.idle && !d.nothing && <Text variant="muted">{d.resultsLabel}</Text>}
      {d.nothing && <EmptyState icon="search-outline" title="Nothing found" description={d.nothingText} />}

      {d.sections.map(s => (
        <View key={s.id} style={st.section}>
          <SectionTitle action={s.seeAll ? 'See all' : null} onAction={s.seeAll}>
            {s.label}
          </SectionTitle>
          {s.credit && <Text variant="dim">{EXERCISE_MEDIA_CREDIT}</Text>}
          {s.rows.map(r => (
            <Pressable
              key={r.key}
              onPress={r.onPress}
              disabled={!r.onPress}
              style={({ pressed }) => [st.row, pressed && st.pressed]}
            >
              {!!r.image && <Image source={r.image} style={st.thumb} />}
              {!r.image && !!r.avatar && <Avatar src={r.avatar} size="md" />}
              {!r.image && !r.avatar && !!r.sport && <SportIcon sport={r.sport} size="md" />}
              {!r.image && !r.avatar && !r.sport && (
                <View style={st.glyph}>
                  <Icon name={r.icon ?? 'barbell-outline'} tone="muted" />
                </View>
              )}
              <View style={st.grow}>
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

const st = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    paddingHorizontal: space[3],
    minHeight: 44,
  },
  input: { flex: 1, paddingVertical: space[3], color: colors.text, fontSize: fs.md },
  section: {
    gap: space[3],
    paddingVertical: space[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  lead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[2],
    paddingHorizontal: space[2],
    borderRadius: radius.md,
  },
  me: { backgroundColor: colors.accentSoft },
  pos: { width: 20 },
  grow: { flex: 1, minWidth: 0, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2], minHeight: 56 },
  pressed: { opacity: 0.7 },
  thumb: { width: 56, height: 56, borderRadius: radius.md, backgroundColor: colors.surface2 },
  glyph: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
