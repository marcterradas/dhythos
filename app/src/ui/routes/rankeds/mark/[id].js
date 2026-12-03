import { StyleSheet, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { Badge, Button, Chip, EmptyState, IconButton, RankEmblem, Row, Screen, Text, Toast } from '@/ui/components'
import { useMark } from '@/ui/hooks/useMark'
import { colors, radius, space } from '@/ui/theme'

// A submitted Rankeds mark (brief §7.8): status, evidence, timeline, owner actions, labelled demo admin.
export default function MarkScreen() {
  const { id } = useLocalSearchParams()
  const m = useMark(String(id))

  if (m.loading) return <Screen />
  if (m.missing) {
    return (
      <Screen>
        <EmptyState icon="search-outline" title="Mark not found">
          <Button href="/explore?tab=rankeds">Go to Rankeds</Button>
        </EmptyState>
      </Screen>
    )
  }

  return (
    <View style={st.screen}>
      <Screen style={st.body}>
        <Row gap={2}>
          <IconButton icon="back" label="Back" onPress={m.back} />
          <Text variant="overline">Mark</Text>
        </Row>

        <Row gap={4}>
          <RankEmblem tier={m.tier} size={72} pending={m.pending} />
          <View style={st.grow}>
            <Text variant="h2">{m.heading}</Text>
            <Text weight="semibold">{m.tierLabel}</Text>
            <Text variant="dim">{m.context}</Text>
            <Badge tone={m.tone}>{m.status}</Badge>
          </View>
        </Row>
        {!!m.issue && <Text variant="small" color={colors.danger}>{m.issue}</Text>}
        <Text variant="muted">{m.evidence}</Text>
        <Row gap={2} wrap>
          <Button size="sm" variant="secondary" href={m.eventHref}>Event standards</Button>
          {!!m.sourceHref && <Button size="sm" variant="secondary" href={m.sourceHref}>Source workout</Button>}
        </Row>

        {!!m.owner.length && (
          <View style={st.section}>
            <Text variant="label">Your actions</Text>
            <Row gap={2} wrap>
              {m.owner.map(a => <Button key={a.id} size="sm" variant={a.variant} onPress={a.onPress} disabled={m.busy}>{a.label}</Button>)}
            </Row>
            {m.confirmWithdraw && (
              <View style={st.card}>
                <Text>{m.withdrawText}</Text>
                <Row gap={2}>
                  <Button size="sm" variant="danger" onPress={m.withdraw} disabled={m.busy}>Withdraw</Button>
                  <Button size="sm" variant="secondary" onPress={m.keep}>Keep</Button>
                </Row>
              </View>
            )}
          </View>
        )}

        <View style={st.section}>
          <Text variant="label">Timeline</Text>
          {m.timeline.map(t => (
            <View key={t.key} style={st.event}>
              <Text weight="semibold">{t.status}</Text>
              <Text variant="dim">{t.meta}</Text>
              {!!t.reason && <Text variant="small">{t.reason}</Text>}
            </View>
          ))}
        </View>

        {!!m.admin.length && (
          <View style={[st.section, st.admin]}>
            <Badge tone="warning" icon="construct-outline">Demo admin</Badge>
            <Text variant="dim">{m.adminNote}</Text>
            <Row gap={2} wrap>
              {m.admin.map(a => <Button key={a.id} size="sm" variant={a.variant} onPress={a.onPress} disabled={m.busy}>{a.label}</Button>)}
            </Row>
            {m.rejecting && (
              <Row gap={2} wrap>
                {m.reasons.map(r => <Chip key={r.id} size="sm" onPress={r.onPress}>{r.id}</Chip>)}
              </Row>
            )}
          </View>
        )}
      </Screen>
      <Toast message={m.toast} />
    </View>
  )
}

const st = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { gap: space[4], paddingBottom: space[10] },
  grow: { flex: 1, minWidth: 0, gap: space[1] },
  section: { gap: space[3], paddingTop: space[4], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderStrong },
  card: { gap: space[3], padding: space[3], borderRadius: radius.md, backgroundColor: colors.surface },
  event: { gap: 2, paddingLeft: space[3], borderLeftWidth: 2, borderLeftColor: colors.border },
  admin: { padding: space[4], borderRadius: radius.md, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.warning, borderTopColor: colors.warning },
})
