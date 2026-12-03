import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { Link, useLocalSearchParams } from 'expo-router'
import {
  Badge,
  Button,
  Chip,
  EmptyState,
  Icon,
  IconButton,
  Leaderboard,
  RankCalculator,
  RankEmblem,
  Row,
  Screen,
  Tabs,
  Text,
} from '@/ui/components'
import { useRankedEvent } from '@/ui/hooks/useRankedEvent'
import { colors, radius, space } from '@/ui/theme'

// Rankeds event page (brief §7.5): Overview (rank, next threshold, tier rail) · Leaderboard · Standards (+ calculator) · My history.
export default function RankedEventScreen() {
  const { event } = useLocalSearchParams()
  const e = useRankedEvent(String(event))

  if (e.loading) return <Screen />
  if (e.missing) {
    return (
      <Screen>
        <EmptyState
          icon="search-outline"
          title="Event not found"
          description="Rankeds has 21 events in five disciplines."
        >
          <Button href="/explore?tab=rankeds">Go to Rankeds</Button>
        </EmptyState>
      </Screen>
    )
  }

  const o = e.overview
  const s = e.standards
  return (
    <Screen style={st.body}>
      <Row gap={2}>
        <IconButton icon="back" label="Back" onPress={e.back} />
        <Text variant="overline">{e.breadcrumb}</Text>
      </Row>
      <Text variant="h1">{e.title}</Text>
      {!!e.note && (
        <Badge tone="warning" icon="alert-circle-outline">
          {e.note}
        </Badge>
      )}
      <Tabs tabs={e.tabs} value={e.tab} onChange={e.setTab} />

      {e.tab === 'overview' && (
        <>
          <Row gap={4}>
            <RankEmblem tier={o.tier} size="xl" />
            <View style={st.grow}>
              <Text variant="h2">{o.tierLabel}</Text>
              {!!o.context && <Text variant="dim">{o.context}</Text>}
              {!!o.best && <Text variant="muted">{o.best}</Text>}
              {!!o.next && <Text weight="semibold">{o.next}</Text>}
              {!!o.gap && <Text variant="muted">{o.gap}</Text>}
            </View>
          </Row>
          {o.empty && (
            <View style={st.card}>
              <Text variant="muted">{o.emptyText}</Text>
              <Button href={o.journalHref}>Open Journal</Button>
            </View>
          )}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.rail}>
            {o.rail.map(t => (
              <View
                key={t.id}
                style={[st.step, t.current && st.stepOn, t.locked && st.faded]}
                accessibilityLabel={`${t.label}, ${t.value}, ${t.state}`}
              >
                <RankEmblem tier={t.id} size="md" />
                <Text weight="semibold">{t.label}</Text>
                <Text variant="dim">{t.value}</Text>
                <Text variant="dim" tone={t.current ? 'default' : 'dim'}>
                  {t.state}
                </Text>
              </View>
            ))}
          </ScrollView>
          <Button variant="secondary" onPress={e.calc.open}>
            Rank calculator
          </Button>
        </>
      )}

      {e.tab === 'board' && <Leaderboard {...e.board} />}

      {e.tab === 'standards' && (
        <>
          <Row gap={2} wrap>
            {s.divisions.map(d => (
              <Chip key={d.id} size="sm" active={d.active} onPress={d.onPress}>
                {d.id}
              </Chip>
            ))}
          </Row>
          {!!s.categories.length && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
              {s.categories.map(c => (
                <Chip key={c.id} size="sm" active={c.active} onPress={c.onPress}>
                  {c.label}
                </Chip>
              ))}
            </ScrollView>
          )}
          <Text variant="dim">{s.source}</Text>
          <View>
            {s.rows.map(r => (
              <View key={r.id} style={st.line}>
                <RankEmblem tier={r.id} size="xs" />
                <Text weight="semibold" fill>
                  {r.label}
                </Text>
                <Text weight="semibold">{r.value}</Text>
              </View>
            ))}
          </View>
          <Text variant="dim">{s.notice}</Text>
          <Button variant="secondary" onPress={e.calc.open}>
            Rank calculator
          </Button>
        </>
      )}

      {e.tab === 'history' && (
        <>
          {e.noHistory && (
            <EmptyState
              icon="trophy-outline"
              title="No marks yet"
              description="Log this event in your Journal with a video and it shows up here."
            />
          )}
          {e.history.map(h => (
            <Link key={h.id} href={h.href} asChild>
              <Pressable style={st.link} accessibilityRole="link">
                <View style={st.grow}>
                  <Text weight="semibold">{h.title}</Text>
                  <Text variant="dim">{h.sub}</Text>
                </View>
                <Icon name="chevron-forward" size="sm" tone="dim" />
              </Pressable>
            </Link>
          ))}
        </>
      )}

      <RankCalculator {...e.calc} />
    </Screen>
  )
}

const st = StyleSheet.create({
  body: { gap: space[4], paddingBottom: space[10] },
  grow: { flex: 1, minWidth: 0, gap: space[1] },
  card: { gap: space[3], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
  rail: { gap: space[2] },
  step: {
    width: 112,
    alignItems: 'center',
    gap: space[1],
    padding: space[3],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  faded: { opacity: 0.55 },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 56,
    paddingVertical: space[2],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: 56,
    paddingVertical: space[2],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
})
