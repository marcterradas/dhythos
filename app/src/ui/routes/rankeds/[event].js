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
  Loading,
  RankCalculator,
  RankEmblem,
  Row,
  Screen,
  Tabs,
  Text,
} from '@/ui/components'
import { useRankedEvent } from '@/ui/hooks/useRankedEvent'
import { radius, space, makeStyles, rem } from '@/ui/theme'

// Rankeds event page (brief §7.5): Overview (rank, next threshold, tier rail) · Leaderboard · Standards (+ calculator) · My history.
export default function RankedEventScreen() {
  const st = useSt()
  const { event } = useLocalSearchParams()
  const e = useRankedEvent(String(event))

  if (e.loading)
    return (
      <Screen>
        <Loading error={e.error} onRetry={e.retry} />
      </Screen>
    )
  if (e.missing) {
    return (
      <Screen>
        <EmptyState icon="search-outline" title={e.missingTitle} description={e.missingText}>
          <Button href="/explore?tab=rankeds">{e.goRankeds}</Button>
        </EmptyState>
      </Screen>
    )
  }

  const o = e.overview
  const s = e.standards
  return (
    <Screen style={st.rankedEvent}>
      <Row gap={2}>
        <IconButton icon="back" label={e.backLabel} onPress={e.back} />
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
            <View style={st.rankedEvent__info}>
              <Text variant="h2">{o.tierLabel}</Text>
              {!!o.context && <Text variant="dim">{o.context}</Text>}
              {!!o.best && <Text variant="muted">{o.best}</Text>}
              {!!o.next && <Text weight="semibold">{o.next}</Text>}
              {!!o.gap && <Text variant="muted">{o.gap}</Text>}
            </View>
          </Row>
          {o.empty && (
            <View style={st.rankedEvent__empty}>
              <Text variant="muted">{o.emptyText}</Text>
              <Button href={o.journalHref}>{o.journalLabel}</Button>
            </View>
          )}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.rankedEvent__rail}>
            {o.rail.map(t => (
              <View
                key={t.id}
                style={[
                  st.rankedEvent__tier,
                  t.current && st['rankedEvent__tier--current'],
                  t.locked && st['rankedEvent__tier--locked'],
                ]}
                accessibilityLabel={t.a11y}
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
            {e.calcLabel}
          </Button>
        </>
      )}

      {e.tab === 'board' && <Leaderboard {...e.board} />}

      {e.tab === 'standards' && (
        <>
          <Row gap={2} wrap>
            {s.divisions.map(d => (
              <Chip key={d.id} size="sm" active={d.active} onPress={d.onPress}>
                {d.label}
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
              <View key={r.id} style={st.rankedEvent__standard}>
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
            {e.calcLabel}
          </Button>
        </>
      )}

      {e.tab === 'history' && (
        <>
          {e.noHistory && <EmptyState icon="trophy-outline" title={e.noHistoryTitle} description={e.noHistoryText} />}
          {e.history.map(h => (
            <Link key={h.id} href={h.href} asChild>
              <Pressable style={st.rankedEvent__historyItem} accessibilityRole="link">
                <View style={st.rankedEvent__info}>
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

const useSt = makeStyles(colors =>
  StyleSheet.create({
    rankedEvent: { gap: space[4], paddingBottom: space[10] },
    rankedEvent__info: { flex: 1, minWidth: 0, gap: space[1] },
    rankedEvent__empty: { gap: space[3], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
    rankedEvent__rail: { gap: space[2] },
    rankedEvent__tier: {
      width: rem(7),
      alignItems: 'center',
      gap: space[1],
      padding: space[3],
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    'rankedEvent__tier--current': { borderColor: colors.accent, backgroundColor: colors.accentSoft },
    'rankedEvent__tier--locked': { opacity: 0.55 },
    rankedEvent__standard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      minHeight: rem(3.5),
      paddingVertical: space[2],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    rankedEvent__historyItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      minHeight: rem(3.5),
      paddingVertical: space[2],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
  }),
)
