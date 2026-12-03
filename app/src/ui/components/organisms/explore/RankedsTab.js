import { Pressable, StyleSheet, View } from 'react-native'
import { Link } from 'expo-router'
import Badge from '@/ui/components/atoms/Badge'
import Button from '@/ui/components/atoms/Button'
import Icon from '@/ui/components/atoms/Icon'
import RankEmblem from '@/ui/components/atoms/RankEmblem'
import Row from '@/ui/components/atoms/Row'
import SportIcon from '@/ui/components/atoms/SportIcon'
import Text from '@/ui/components/atoms/Text'
import SectionTitle from '@/ui/components/molecules/SectionTitle'
import Leaderboard from '@/ui/components/organisms/Leaderboard'
import { useRankeds } from '@/ui/hooks/useRankeds'
import { colors, radius, space } from '@/ui/theme'

// Rankeds segment of Explore (brief §7.3): top-three official ranks, next threshold, disciplines → events, My Marks.
// Props: data (useExplore: rankeds, board)
export default function RankedsTab({ data }) {
  const r = useRankeds(data.rankeds)
  return (
    <>
      <View style={st.section}>
        {r.hasRanks ? (
          <>
            <Row gap={4} align="flex-end" justify="center">
              {r.top.map(t => (
                <Link key={t.id} href={t.href} asChild>
                  <Pressable style={st.topItem} accessibilityRole="link" accessibilityLabel={`${t.label}: ${t.tierLabel}, ${t.value}`}>
                    <RankEmblem tier={t.tier} size={t.size} />
                    <Text weight="semibold" align="center">{t.tierLabel}</Text>
                    <Text variant="dim" align="center" numberOfLines={1}>{t.label}</Text>
                    <Text variant="small" align="center">{t.value}</Text>
                  </Pressable>
                </Link>
              ))}
            </Row>
            <Text variant="muted" align="center">{r.next}</Text>
          </>
        ) : (
          <>
            <Text variant="h3">Compete when you're ready</Text>
            <Text variant="muted">Rankeds is optional. Each event has fixed standards; submit a logged result to get a rank. Boards stay open to browse.</Text>
          </>
        )}
        {!!r.pendingLabel && <Badge tone="warning" icon="time-outline">{r.pendingLabel}</Badge>}
      </View>

      <View style={st.section}>
        <SectionTitle>Disciplines</SectionTitle>
        {r.disciplines.map(d => (
          <View key={d.id}>
            <Pressable onPress={d.toggle} style={st.row} accessibilityRole="button" accessibilityState={{ expanded: d.open }}>
              <SportIcon sport={d.sport} />
              <View style={st.grow}>
                <Text weight="semibold">{d.label}</Text>
                <Text variant="dim">{d.sub}</Text>
              </View>
              <RankEmblem tier={d.tier} size={28} />
              <Icon name={d.open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textDim} />
            </Pressable>
            {d.open && d.events.map(e => (
              <Link key={e.id} href={e.href} asChild>
                <Pressable style={st.event} accessibilityRole="link">
                  <RankEmblem tier={e.tier} size={24} />
                  <View style={st.grow}>
                    <Text weight="medium">{e.label}</Text>
                    <Text variant="dim">{e.sub}</Text>
                  </View>
                  {e.pending && <Badge tone="warning">Pending</Badge>}
                  <Icon name="chevron-forward" size={16} color={colors.textDim} />
                </Pressable>
              </Link>
            ))}
          </View>
        ))}
      </View>

      <View style={st.section}>
        <SectionTitle>My marks</SectionTitle>
        {r.marks.map(m => (
          <Link key={m.id} href={m.href} asChild>
            <Pressable style={st.row} accessibilityRole="link">
              <View style={st.grow}>
                <Text weight="medium">{m.title}</Text>
                <Text variant="dim">{m.date}</Text>
              </View>
              <Badge tone={m.tone}>{m.status}</Badge>
            </Pressable>
          </Link>
        ))}
        <Button variant="secondary" href="/rankeds/submit">Submit a Journal result</Button>
      </View>

      <View style={st.section}>
        <SectionTitle>Leaderboards</SectionTitle>
        <Leaderboard entries={data.board} competitor={data.rankeds.competitor} initialEventId={r.boardEvent} />
      </View>
    </>
  )
}

const st = StyleSheet.create({
  section: { gap: space[3], paddingVertical: space[4], borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  topItem: { alignItems: 'center', gap: 2, width: 104 },
  grow: { flex: 1, minWidth: 0, gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 56, paddingVertical: space[2] },
  event: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 48, paddingVertical: space[2], paddingLeft: space[4], marginLeft: space[5], borderLeftWidth: 1, borderLeftColor: colors.border, borderRadius: radius.sm },
})
