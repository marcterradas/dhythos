import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { Link } from 'expo-router'
import Avatar from '@/ui/components/atoms/Avatar'
import Button from '@/ui/components/atoms/Button'
import Chip from '@/ui/components/atoms/Chip'
import RankEmblem from '@/ui/components/atoms/RankEmblem'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { useLeaderboard } from '@/ui/hooks/useLeaderboard'
import { colors, radius, space } from '@/ui/theme'

// Rankeds leaderboard (brief §7.9): one event/division/category at a time, scopes, filters, shared ranks.
// Props: entries (BoardEntry[]), competitor, eventId (fixed: hides discipline/event pickers) or initialEventId.
export default function Leaderboard(props) {
  const b = useLeaderboard(props)
  return (
    <View style={st.wrap}>
      <ChipRow items={b.scopes} />
      {!!b.territories.length && <ChipRow items={b.territories} />}
      {!b.fixed && <ChipRow items={b.disciplines} />}
      {!b.fixed && <ChipRow items={b.events} />}
      <Row gap={2} wrap>
        {b.divisions.map(d => <Chip key={d.id} size="sm" active={d.active} onPress={d.onPress}>{d.id}</Chip>)}
        <Chip size="sm" active={b.verified.active} onPress={b.verified.onPress}>Verified only</Chip>
        {b.periods.map(p => <Chip key={p.id} size="sm" active={p.active} onPress={p.onPress}>{p.label}</Chip>)}
      </Row>
      {!!b.categories.length && <ChipRow items={b.categories} />}

      <Text variant="small" weight="semibold">{b.context}</Text>
      {!!b.scopeNote && <Text variant="dim">{b.scopeNote}</Text>}

      {b.empty && <Text variant="muted" style={st.empty}>{b.emptyText}</Text>}
      <View>
        {b.rows.map(r => <BoardRow key={r.id} r={r} />)}
      </View>
      {!!b.more && <Button variant="secondary" onPress={b.more}>Show more</Button>}
      {!!b.me && (
        <View style={st.mine}>
          <Text variant="overline">Your position</Text>
          <BoardRow r={b.me} />
        </View>
      )}
      {!b.empty && <Text variant="dim">{b.tieNote}</Text>}
    </View>
  )
}

// Horizontal scrollable chips.
function ChipRow({ items }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chips}>
      {items.map(i => <Chip key={i.id} size="sm" active={i.active} onPress={i.onPress}>{i.label}</Chip>)}
    </ScrollView>
  )
}

// One athlete: position, avatar, name + tier/status/date, emblem, best mark.
function BoardRow({ r }) {
  return (
    <Link href={r.href} asChild>
      <Pressable style={r.me ? st.rowMe : st.row} accessibilityRole="link" accessibilityLabel={`${r.position}. ${r.name}, ${r.value}, ${r.sub}`}>
        <Text weight="bold" color={colors.textDim} style={st.pos}>{r.position}</Text>
        <Avatar src={r.avatar} size="sm" />
        <View style={st.grow}>
          <Text weight="semibold" numberOfLines={1}>{r.name}</Text>
          <Text variant="dim" numberOfLines={1}>{r.sub}</Text>
        </View>
        <RankEmblem tier={r.tier} size={24} />
        <Text weight="semibold" style={st.value}>{r.value}</Text>
      </Pressable>
    </Link>
  )
}

const row = { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 56, paddingVertical: space[2], paddingHorizontal: space[2], borderRadius: radius.md }
const st = StyleSheet.create({
  wrap: { gap: space[3] },
  chips: { gap: space[2] },
  row,
  rowMe: { ...row, backgroundColor: colors.accentSoft },
  pos: { width: 24, textAlign: 'center' },
  grow: { flex: 1, minWidth: 0, gap: 2 },
  value: { minWidth: 64, textAlign: 'right' },
  empty: { paddingVertical: space[4] },
  mine: { gap: space[1], paddingTop: space[2], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderStrong },
})
