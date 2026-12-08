import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { Link } from 'expo-router'
import Avatar from '@/ui/components/base/Avatar'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import RankEmblem from '@/ui/components/base/RankEmblem'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { useLeaderboard } from '@/ui/hooks/useLeaderboard'
import { radius, space, makeStyles, rem } from '@/ui/theme'

// Rankeds leaderboard (brief §7.9): one event/division/category at a time, scopes, filters, shared ranks.
// Props: entries (BoardEntry[]), competitor, eventId (fixed: hides discipline/event pickers) or initialEventId.
export default function Leaderboard(props) {
  const st = useSt()
  const b = useLeaderboard(props)
  return (
    <View style={st.leaderboard}>
      <ChipRow items={b.scopes} />
      {!!b.territories.length && <ChipRow items={b.territories} />}
      {!b.fixed && <ChipRow items={b.disciplines} />}
      {!b.fixed && <ChipRow items={b.events} />}
      <Row gap={2} wrap>
        {b.divisions.map(d => (
          <Chip key={d.id} size="sm" active={d.active} onPress={d.onPress}>
            {d.label}
          </Chip>
        ))}
        {b.periods.map(p => (
          <Chip key={p.id} size="sm" active={p.active} onPress={p.onPress}>
            {p.label}
          </Chip>
        ))}
      </Row>
      {!!b.categories.length && <ChipRow items={b.categories} />}

      <Text variant="small" weight="semibold">
        {b.context}
      </Text>
      {!!b.scopeNote && <Text variant="dim">{b.scopeNote}</Text>}

      {b.empty && (
        <View style={st.leaderboard__empty}>
          <Text variant="muted">{b.emptyText}</Text>
        </View>
      )}
      <View>
        {b.rows.map(r => (
          <BoardRow key={r.id} r={r} />
        ))}
      </View>
      {!!b.more && (
        <Button variant="secondary" onPress={b.more}>
          {b.moreLabel}
        </Button>
      )}
      {!!b.me && (
        <View style={st.leaderboard__mine}>
          <Text variant="overline">{b.meTitle}</Text>
          <BoardRow r={b.me} />
        </View>
      )}
      {!b.empty && <Text variant="dim">{b.tieNote}</Text>}
    </View>
  )
}

// Horizontal scrollable chips.
function ChipRow({ items }) {
  const st = useSt()
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.leaderboard__chips}>
      {items.map(i => (
        <Chip key={i.id} size="sm" active={i.active} onPress={i.onPress}>
          {i.label}
        </Chip>
      ))}
    </ScrollView>
  )
}

// One athlete: position, avatar, name + tier/status/date, emblem, best mark.
function BoardRow({ r }) {
  const st = useSt()
  return (
    <Link href={r.href} asChild>
      <Pressable
        style={StyleSheet.flatten([st.leaderboard__entry, r.me && st['leaderboard__entry--me']])}
        accessibilityRole="link"
        accessibilityLabel={r.a11y}
      >
        <View style={st.leaderboard__pos}>
          <Text weight="bold" tone="dim" align="center">
            {r.position}
          </Text>
        </View>
        <Avatar src={r.avatar} size="sm" />
        <View style={st.leaderboard__info}>
          <Text weight="semibold" numberOfLines={1}>
            {r.name}
          </Text>
          <Text variant="dim" numberOfLines={1}>
            {r.sub}
          </Text>
        </View>
        <RankEmblem tier={r.tier} size="xs" />
        <View style={st.leaderboard__value}>
          <Text weight="semibold" align="right">
            {r.value}
          </Text>
        </View>
      </Pressable>
    </Link>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    leaderboard: { gap: space[3] },
    leaderboard__chips: { gap: space[2] },
    leaderboard__entry: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      minHeight: rem(3.5),
      paddingVertical: space[2],
      paddingHorizontal: space[2],
      borderRadius: radius.md,
    },
    'leaderboard__entry--me': { backgroundColor: colors.accentSoft },
    leaderboard__pos: { width: rem(1.5) },
    leaderboard__info: { flex: 1, minWidth: 0, gap: rem(0.125) },
    leaderboard__value: { minWidth: rem(4) },
    leaderboard__empty: { paddingVertical: space[4] },
    leaderboard__mine: {
      gap: space[1],
      paddingTop: space[2],
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.borderStrong,
    },
  }),
)
