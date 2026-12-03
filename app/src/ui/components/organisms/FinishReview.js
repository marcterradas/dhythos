import { StyleSheet, View } from 'react-native'
import Badge from '@/ui/components/atoms/Badge'
import Button from '@/ui/components/atoms/Button'
import Chip from '@/ui/components/atoms/Chip'
import Input from '@/ui/components/atoms/Input'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import EmptyState from '@/ui/components/molecules/EmptyState'
import StatRow from '@/ui/components/molecules/StatRow'
import { useFinishReview } from '@/ui/hooks/useFinishReview'
import { colors, space } from '@/ui/theme'

// Finish review (brief §6.7): what was done, PRs, vs last time, then optional satisfaction + private note.
// Nothing is published from here. Props: summary (domain finishSummary), saving, onSave({ satisfaction, reflection }),
// onBack(), onDiscard()
export default function FinishReview({ summary, saving, onSave, onBack, onDiscard }) {
  const f = useFinishReview(summary, saving, onSave)

  if (f.nothingDone) {
    return (
      <EmptyState
        icon="hourglass-outline"
        title="No completed sets"
        description="Complete at least one set to save this workout, or discard it."
      >
        <Row>
          <Button onPress={onBack}>Back to workout</Button>
          <Button variant="danger" onPress={onDiscard}>
            Discard
          </Button>
        </Row>
      </EmptyState>
    )
  }

  return (
    <View style={{ gap: space[5] }}>
      <StatRow stats={f.stats} />

      <View style={st.list}>
        {f.rows.map(r => (
          <View key={r.name} style={st.row}>
            <Text variant="small" fill numberOfLines={1}>
              {r.name}
            </Text>
            {r.pr && (
              <Badge tone="accent" variant="solid">
                PR
              </Badge>
            )}
            <Text variant="muted">{r.setsLabel}</Text>
          </View>
        ))}
      </View>

      {f.showNotes && (
        <View style={{ gap: space[1] }}>
          {!!f.prs && <Text variant="small">{f.prs}</Text>}
          {!!f.vsLast && <Text variant="dim">{f.vsLast}</Text>}
          <Text variant="dim">
            Volume = external load × reps of completed sets; bodyweight and timed sets not included.
          </Text>
        </View>
      )}

      {!!f.missed && <Text variant="muted">{f.missed}</Text>}

      <View style={{ gap: space[2] }}>
        <Text variant="label">How did today’s training feel? (optional)</Text>
        <Row wrap gap={2}>
          {f.feelings.map(x => (
            <Chip key={x.label} size="sm" active={x.active} onPress={x.onPress}>
              {x.label}
            </Chip>
          ))}
        </Row>
      </View>

      <Input
        label="Private note (only you see it)"
        value={f.reflection}
        onChangeText={f.setReflection}
        multiline
        placeholder="Anything worth remembering?"
      />

      <View style={{ gap: space[2] }}>
        <Button size="lg" disabled={saving} onPress={f.save}>
          {f.saveLabel}
        </Button>
        <Button variant="ghost" onPress={onBack}>
          Back to workout
        </Button>
      </View>
    </View>
  )
}

const st = StyleSheet.create({
  list: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingVertical: space[2],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
})
