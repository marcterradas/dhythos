import { Pressable, StyleSheet, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { Badge, Button, Chip, EmptyState, Icon, IconButton, Input, RankEmblem, Row, Screen, Text } from '@/ui/components'
import { useSubmitMark } from '@/ui/hooks/useSubmitMark'
import { colors, radius, space } from '@/ui/theme'

// Submit a Journal result to Rankeds (brief §7.7): opt-in, five steps, receipt. Never triggered by saving a workout.
export default function SubmitMarkScreen() {
  const { entry } = useLocalSearchParams()
  const s = useSubmitMark(entry ? String(entry) : null)

  if (s.loading) return <Screen />
  if (s.receipt) {
    return (
      <Screen>
        <EmptyState icon="checkmark-circle-outline" title="Submitted" description={s.receipt.title}>
          <Badge tone={s.receipt.tone}>{s.receipt.status}</Badge>
          <Text variant="muted" align="center">{s.receipt.text}</Text>
          <View style={st.actions}>
            <Button href={s.receipt.href}>View mark</Button>
            <Button variant="ghost" href="/explore?tab=rankeds">Back to Rankeds</Button>
          </View>
        </EmptyState>
      </Screen>
    )
  }

  return (
    <Screen style={st.body}>
      <Row gap={2}>
        <IconButton icon="close" label="Cancel submission" onPress={s.cancel} />
        <Text variant="h2" style={st.grow}>Submit to Rankeds</Text>
      </Row>

      {s.empty ? (
        <EmptyState icon="trophy-outline" title="No eligible results" description="Log a ranked lift (completed sets) or a GPS-recorded run or ride of an exact event distance.">
          <Button href="/journal">Open Journal</Button>
        </EmptyState>
      ) : (
        <>
          <Row gap={1} wrap>
            {s.steps.map(t => (
              <Text key={t.id} variant="small" weight={t.active ? 'semibold' : 'regular'} color={t.active ? colors.text : t.done ? colors.textMuted : colors.textDim} style={st.step}>{t.label}</Text>
            ))}
          </Row>

          {s.step === 'Result' && (
            <View>
              <Text variant="muted">Pick a result you logged. The value comes from the Journal entry, never typed in here.</Text>
              {s.options.map(o => (
                <Pressable key={o.key} onPress={o.onPress} disabled={o.taken} style={[st.option, o.active && st.optionOn, o.taken && st.faded]}
                  accessibilityRole="radio" accessibilityState={{ checked: o.active, disabled: o.taken }}>
                  <View style={st.grow}>
                    <Text weight="semibold">{o.title}</Text>
                    <Text variant="dim">{o.sub}</Text>
                  </View>
                  {o.active && <Icon name="checkmark-circle" size={20} color={colors.accent} />}
                </Pressable>
              ))}
            </View>
          )}

          {s.step === 'Details' && s.strength && (
            <>
              <Text variant="label">Competition division</Text>
              <Row gap={2}>
                {s.divisions.map(d => <Chip key={d.id} size="sm" active={d.active} onPress={d.onPress}>{d.id}</Chip>)}
              </Row>
              <Input label="Bodyweight (kg)" keyboardType="decimal-pad" value={s.bodyweight} onChangeText={s.setBodyweight} error={s.detailError} />
              <Text variant="dim">{s.bodyweightHint}</Text>
              {!!s.detailError && <Text variant="small" color={colors.danger}>{s.detailError}</Text>}
            </>
          )}
          {s.step === 'Details' && !s.strength && s.provenance.map(l => <Line key={l.k} {...l} />)}

          {s.step === 'Preview' && !!s.preview && (
            <>
              <Row gap={3}>
                <RankEmblem tier={s.preview.tier} size={56} pending />
                <Text variant="h3">{s.preview.label}</Text>
              </Row>
              {s.preview.lines.map(l => <Line key={l.k} {...l} />)}
              <Text variant="muted">{s.visibility}</Text>
              <Pressable onPress={s.toggleConsent} style={st.check} accessibilityRole="checkbox" accessibilityState={{ checked: s.consent }}>
                <Icon name={s.consent ? 'checkbox' : 'square-outline'} size={22} color={s.consent ? colors.accent : colors.textDim} />
                <Text style={st.grow}>I want to compete with this result and accept that it is public.</Text>
              </Pressable>
            </>
          )}

          {s.step === 'Evidence' && (
            <>
              <Text variant="muted">{s.videoText}</Text>
              <Pressable onPress={s.toggleVideo} style={st.check} accessibilityRole="checkbox" accessibilityState={{ checked: s.video }}>
                <Icon name={s.video ? 'videocam' : 'videocam-outline'} size={22} color={s.video ? colors.accent : colors.textDim} />
                <Text style={st.grow}>Attach video</Text>
              </Pressable>
              <Badge tone="warning">{s.videoNote}</Badge>
            </>
          )}

          {s.step === 'Submit' && s.review.map(l => <Line key={l.k} {...l} />)}
          {!!s.error && <Text variant="small" color={colors.danger}>{s.error}</Text>}

          <Row gap={2}>
            {!s.first && <Button variant="secondary" onPress={s.prev}>Back</Button>}
            <View style={st.grow} />
            {s.isLast
              ? <Button onPress={s.submit} disabled={s.busy}>Submit</Button>
              : <Button onPress={s.next} disabled={!s.canNext}>Next</Button>}
          </Row>
        </>
      )}
    </Screen>
  )
}

// One label/value row.
function Line({ k, v }) {
  return (
    <Row justify="space-between" gap={3} style={st.line}>
      <Text variant="muted">{k}</Text>
      <Text weight="semibold" align="right" style={st.value}>{v}</Text>
    </Row>
  )
}

const st = StyleSheet.create({
  body: { gap: space[4], paddingBottom: space[10] },
  grow: { flex: 1, minWidth: 0 },
  actions: { gap: space[2], alignSelf: 'stretch', marginTop: space[4] },
  step: { paddingRight: space[2] },
  option: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 56, padding: space[3], marginTop: space[2], borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  optionOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  faded: { opacity: 0.5 },
  check: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 48, padding: space[3], borderRadius: radius.md, backgroundColor: colors.surface },
  line: { minHeight: 36, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  value: { flexShrink: 1 },
})
