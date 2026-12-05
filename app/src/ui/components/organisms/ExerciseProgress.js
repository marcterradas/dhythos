import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { useExerciseProgress } from '@/ui/hooks/useExerciseProgress'
import { radius, space, makeStyles, rem } from '@/ui/theme'

// Heaviest set per session, per exercise, with the exercise's weight goal as a dashed line.
// Props: series (domain/progress exerciseSeries), goals, onGoal(goal | { type: 'load', exercise })
// ponytail: column bars (no SVG lib); tap a bar instead of hover. Upgrade: react-native-svg.
export default function ExerciseProgress({ series, goals, onGoal }) {
  const st = useSt()
  const c = useExerciseProgress(series, goals, onGoal)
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
        <View style={st.exerciseProgress__title}>
          <Text weight="semibold">{c.name}</Text>
          <Text variant="dim">{c.sub}</Text>
        </View>
        <View style={st.exerciseProgress__stats}>
          <Text variant="h2">
            {c.value}
            <Text variant="dim">{c.unit}</Text>
          </Text>
          <Text variant="dim" tone={c.deltaTone}>
            {c.delta}
          </Text>
          {!!c.goal && (
            <Text variant="dim" tone={c.goal.reached ? 'accent' : 'default'}>
              {c.goal.status}
            </Text>
          )}
        </View>
      </Row>

      <View style={st.exerciseProgress__plot}>
        <View style={st.exerciseProgress__yAxis}>
          {c.ticks.map(k => (
            <View key={k.key} style={[st.exerciseProgress__tickLabel, { bottom: k.bottom }]}>
              <Text variant="dim" align="right">
                {k.label}
              </Text>
            </View>
          ))}
        </View>
        <View style={st.exerciseProgress__graph}>
          <View style={st.exerciseProgress__chart}>
            {c.ticks.map(k => (
              <View key={k.key} style={[st.exerciseProgress__gridLine, { bottom: k.bottom }]} pointerEvents="none" />
            ))}
            {c.bars.map(b => (
              <Pressable
                key={b.key}
                style={st.exerciseProgress__column}
                onPress={b.onPress}
                accessibilityRole="button"
                accessibilityLabel={b.label}
              >
                <View
                  style={[
                    st.exerciseProgress__bar,
                    { height: b.height },
                    b.active && st['exerciseProgress__bar--active'],
                  ]}
                />
              </Pressable>
            ))}
            <View
              style={[st.exerciseProgress__currentLine, { bottom: c.current.bottom }]}
              pointerEvents="none"
              accessibilityLabel={c.current.label}
            >
              <View style={st.exerciseProgress__currentDot} />
            </View>
            {!!c.goal && (
              <View style={[st.exerciseProgress__goalLine, { bottom: c.goal.bottom }]} pointerEvents="none">
                <View style={st.exerciseProgress__goalLabel}>
                  <Text variant="dim">{c.goal.label}</Text>
                </View>
              </View>
            )}
          </View>
          <View style={st.exerciseProgress__xAxis}>
            <Text variant="dim">{c.from}</Text>
            <Text variant="dim">{c.to}</Text>
          </View>
        </View>
      </View>

      <Text variant="dim">{c.caption}</Text>
      <Row gap={2}>
        <Button size="sm" variant="secondary" onPress={c.editGoal}>
          {c.goalAction}
        </Button>
        <Button size="sm" variant="secondary" href={c.openHref}>
          {c.openLabel}
        </Button>
      </Row>
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    exerciseProgress__plot: { flexDirection: 'row', gap: space[2], paddingTop: space[3] },
    exerciseProgress__yAxis: { width: rem(2), height: rem(10) },
    exerciseProgress__tickLabel: { position: 'absolute', right: 0, transform: [{ translateY: rem(0.5) }] },
    exerciseProgress__chart: { height: rem(10), flexDirection: 'row', alignItems: 'flex-end', gap: rem(0.1875) },
    exerciseProgress__gridLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    exerciseProgress__currentLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 0,
      borderWidth: 1,
      borderStyle: 'dotted',
      borderColor: colors.accent,
    },
    exerciseProgress__currentDot: {
      position: 'absolute',
      right: rem(-0.25),
      top: rem(-0.25),
      width: rem(0.4375),
      height: rem(0.4375),
      borderRadius: rem(0.25),
      backgroundColor: colors.accent,
    },
    exerciseProgress__column: { flex: 1, height: '100%', justifyContent: 'flex-end' },
    exerciseProgress__bar: {
      backgroundColor: colors.accentSoft,
      borderTopLeftRadius: radius.sm / 2,
      borderTopRightRadius: radius.sm / 2,
      borderTopWidth: 2,
      borderTopColor: colors.accent,
    },
    'exerciseProgress__bar--active': { backgroundColor: colors.accent },
    exerciseProgress__goalLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 0,
      borderWidth: 0.5,
      borderStyle: 'dashed',
      borderColor: colors.text,
    },
    exerciseProgress__goalLabel: {
      position: 'absolute',
      right: 0,
      bottom: rem(0.125),
      backgroundColor: colors.bg,
      paddingHorizontal: rem(0.25),
    },
    exerciseProgress__xAxis: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: rem(0.25),
    },
    exerciseProgress__title: { flex: 1 },
    exerciseProgress__graph: { flex: 1 },
    exerciseProgress__stats: { alignItems: 'flex-end', gap: rem(0.125) },
  }),
)
