import { StyleSheet, View } from 'react-native'
import Chip from '@/ui/components/base/Chip'
import Input from '@/ui/components/base/Input'
import RankEmblem from '@/ui/components/base/RankEmblem'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import Sheet from '@/ui/components/base/Sheet'
import { useRankCalculator } from '@/ui/hooks/useRankCalculator'
import { radius, space, makeStyles } from '@/ui/theme'

// Rank Calculator drawer (brief §7.5): hypothetical mark → category, potential tier, next threshold.
// Props: visible, onClose, event, defaults ({ division, bodyweightKg })
export default function RankCalculator({ visible, onClose, event, defaults }) {
  const st = useSt()
  const c = useRankCalculator(event, defaults)
  return (
    <Sheet visible={visible} onClose={onClose} overline={c.overline} title={event.label}>
      <Row gap={2}>
        {c.divisions.map(d => (
          <Chip key={d.id} size="sm" active={d.active} onPress={d.onPress}>
            {d.label}
          </Chip>
        ))}
      </Row>
      {c.strength && (
        <Input
          label={c.bodyweightLabel}
          keyboardType="decimal-pad"
          value={c.bodyweight}
          onChangeText={c.setBodyweight}
        />
      )}
      <Input
        label={c.valueLabel}
        placeholder={c.valuePlaceholder}
        keyboardType={c.strength ? 'decimal-pad' : 'numbers-and-punctuation'}
        value={c.value}
        onChangeText={c.setValue}
        error={c.error}
      />
      {!!c.error && (
        <Text variant="small" tone="danger">
          {c.error}
        </Text>
      )}
      {!!c.result && (
        <View style={st.rankCalculator__result}>
          <Row gap={3}>
            <RankEmblem tier={c.result.tier} size="md" />
            <Text variant="h3">{c.result.tierLabel}</Text>
          </Row>
          {c.result.lines.map(l => (
            <Row key={l.k} justify="space-between">
              <Text variant="muted">{l.k}</Text>
              <Text weight="semibold">{l.v}</Text>
            </Row>
          ))}
        </View>
      )}
      <Text variant="dim">{c.disclaimer}</Text>
    </Sheet>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    rankCalculator__result: {
      gap: space[2],
      padding: space[4],
      borderRadius: radius.md,
      backgroundColor: colors.surface,
    },
  }),
)
