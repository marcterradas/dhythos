import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { useExerciseProgress } from '@/ui/hooks/useExerciseProgress'
import { radius, space, makeStyles } from '@/ui/theme'

// Best estimated 1RM per session, per exercise. Props: series (domain/progress exerciseSeries).
// ponytail: column bars (no SVG lib); tap a bar instead of hover. Upgrade: react-native-svg.
export default function ExerciseProgress({ series }) {
  const st = useSt()
  const c = useExerciseProgress(series)
  return (
    <View style={{ gap: space[3] }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
        {c.chips.map(e => (
          <Chip key={e.id} size="sm" active={e.active} onPress={e.onPress}>
            {e.label}
          </Chip>
        ))}
      </ScrollView>

      <Row gap={3} justify="space-between" align="flex-start">
        <View style={st.grow}>
          <Text weight="semibold">{c.name}</Text>
          <Text variant="dim">{c.sub}</Text>
        </View>
        <View style={st.right}>
          <Text variant="h2">
            {c.value}
            <Text variant="dim">{c.unit}</Text>
          </Text>
          <Text variant="dim" tone={c.deltaTone}>
            {c.delta}
          </Text>
        </View>
      </Row>

      <View>
        <Text variant="dim">{c.max}</Text>
        <View style={st.chart}>
          {c.bars.map(b => (
            <Pressable
              key={b.key}
              style={st.col}
              onPress={b.onPress}
              accessibilityRole="button"
              accessibilityLabel={b.label}
            >
              <View style={[st.bar, { height: b.height }, b.active && st.barActive]} />
            </Pressable>
          ))}
        </View>
        <View style={st.axis}>
          <Text variant="dim">{c.from}</Text>
          <Text variant="dim">{c.to}</Text>
        </View>
      </View>

      <Row justify="space-between" gap={3}>
        <Text variant="dim" fill>
          {c.caption}
        </Text>
        <Button size="sm" variant="secondary" href={c.openHref}>
          {c.openLabel}
        </Button>
      </Row>
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    chart: {
      height: 100,
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 3,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginTop: 4,
    },
    col: { flex: 1, height: '100%', justifyContent: 'flex-end' },
    bar: {
      backgroundColor: colors.accentSoft,
      borderTopLeftRadius: radius.sm / 2,
      borderTopRightRadius: radius.sm / 2,
      borderTopWidth: 2,
      borderTopColor: colors.accent,
    },
    barActive: { backgroundColor: colors.accent },
    axis: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
    grow: { flex: 1 },
    right: { alignItems: 'flex-end', gap: 2 },
  }),
)
