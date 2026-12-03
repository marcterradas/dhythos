import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Chip from '@/ui/components/atoms/Chip'
import Input from '@/ui/components/atoms/Input'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import EmptyState from '@/ui/components/molecules/EmptyState'
import StatRow from '@/ui/components/molecules/StatRow'
import { SATISFACTION } from 'shared/domain/session'
import { formatMinutes } from 'shared/domain/journal'
import { parseYmd } from 'shared/domain/dates'
import { colors, fs, fw, radius, space } from '@/ui/theme'

const fmtDate = d => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(parseYmd(d))
const kg = n => `${Math.round(n).toLocaleString('en')} kg`

// Finish review (brief §6.7): what was done, PRs, vs last time, then optional satisfaction + private note.
// Nothing is published from here. Props: summary (domain finishSummary), saving, onSave({ satisfaction, reflection }),
// onBack(), onDiscard()
export default function FinishReview({ summary: s, saving, onSave, onBack, onDiscard }) {
  const [satisfaction, setSatisfaction] = useState(null)
  const [reflection, setReflection] = useState('')
  const missed = s.totalSets - s.doneSets

  if (!s.doneSets) {
    return (
      <EmptyState icon="hourglass-outline" title="No completed sets" description="Complete at least one set to save this workout, or discard it.">
        <Row>
          <Button onPress={onBack}>Back to workout</Button>
          <Button variant="danger" onPress={onDiscard}>Discard</Button>
        </Row>
      </EmptyState>
    )
  }

  const delta = s.previous && s.volumeKg - s.previous.volumeKg
  return (
    <View style={{ gap: space[5] }}>
      <StatRow stats={[['Time', formatMinutes(s.durationMin)], ['Sets', `${s.doneSets}/${s.totalSets}`], s.volumeKg > 0 && ['Volume', kg(s.volumeKg)]]} />

      <View style={st.list}>
        {s.rows.map(r => (
          <Row key={r.name} gap={2} style={st.row}>
            <Text variant="small" style={{ flex: 1 }} numberOfLines={1}>{r.name}</Text>
            {r.pr && <Text variant="dim" weight="bold" color={colors.accentInk} style={st.pr}>PR</Text>}
            <Text variant="small" color={colors.textMuted}>{r.sets} set{r.sets === 1 ? '' : 's'}</Text>
          </Row>
        ))}
      </View>

      {(s.prs.length > 0 || s.previous) && (
        <View style={{ gap: space[1] }}>
          {s.prs.length > 0 && <Text variant="small">New best estimated 1RM: {s.prs.join(', ')}</Text>}
          {!!s.previous && s.previous.volumeKg > 0 && s.volumeKg > 0 && (
            <Text variant="dim">
              Volume vs last time ({fmtDate(s.previous.date)}): {delta >= 0 ? '+' : '−'}{kg(Math.abs(delta))}
            </Text>
          )}
          <Text variant="dim">Volume = external load × reps of completed sets; bodyweight and timed sets not included.</Text>
        </View>
      )}

      {missed > 0 && (
        <Text variant="muted">{missed} planned set{missed === 1 ? ' was' : 's were'} not done. Only completed sets are saved.</Text>
      )}

      <View style={{ gap: space[2] }}>
        <Text variant="label">How did today's training feel? (optional)</Text>
        <Row wrap gap={2}>
          {SATISFACTION.map((label, i) => (
            <Chip key={label} size="sm" active={satisfaction === i + 1} onPress={() => setSatisfaction(v => (v === i + 1 ? null : i + 1))}>{label}</Chip>
          ))}
        </Row>
      </View>

      <Input label="Private note (only you see it)" value={reflection} onChangeText={setReflection} multiline
        placeholder="Anything worth remembering?" style={{ minHeight: 72, textAlignVertical: 'top' }} />

      <View style={{ gap: space[2] }}>
        <Button size="lg" disabled={saving} onPress={() => onSave({ satisfaction, reflection })}>
          {saving ? 'Saving…' : missed > 0 ? 'Save completed sets' : 'Save workout'}
        </Button>
        <Button variant="ghost" onPress={onBack}>Back to workout</Button>
      </View>
    </View>
  )
}

const st = StyleSheet.create({
  list: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  row: { paddingVertical: space[2], borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  pr: { fontSize: fs.xs, fontWeight: fw.bold, letterSpacing: 0.5, backgroundColor: colors.accent, paddingVertical: 1, paddingHorizontal: 5, borderRadius: radius.sm, overflow: 'hidden' },
})
