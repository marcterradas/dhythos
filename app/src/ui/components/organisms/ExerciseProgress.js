import { Pressable, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Row from '@/ui/components/base/Row'
import Select from '@/ui/components/base/Select'
import Text from '@/ui/components/base/Text'
import { useExerciseProgress } from '@/ui/hooks/useExerciseProgress'
import { radius, space, touch, makeStyles, rem } from '@/ui/theme'

// Line of the heaviest set per session, per exercise, with the exercise's weight goal line, a goal meter and a legend.
// Props: series (domain/progress exerciseSeries), goals, onGoal(goal | { type: 'load', exercise })
// ponytail: line = rotated Views (no SVG lib); tap a point instead of hover. Upgrade: react-native-svg.
export default function ExerciseProgress({ series, initialId, goals, onGoal }) {
  const st = useSt()
  const c = useExerciseProgress(series, goals, onGoal, initialId)
  return (
    <View style={{ gap: space[3] }}>
      <Row gap={3} justify="space-between" align="flex-start">
        <View style={st.exerciseProgress__title}>
          <Select label={c.exerciseLabel} options={c.exercises} />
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
        </View>
      </Row>

      <View style={st.exerciseProgress__plot}>
        <View style={[st.exerciseProgress__yAxis, { height: c.height }]}>
          {c.ticks.map(k => (
            <View key={k.key} style={[st.exerciseProgress__tickLabel, { bottom: k.bottom }]}>
              <Text variant="dim" align="right">
                {k.label}
              </Text>
            </View>
          ))}
        </View>
        <View style={st.exerciseProgress__graph}>
          <View style={{ height: c.height }} onLayout={c.onLayout}>
            {c.minorTicks.map(k => (
              <View
                key={k.key}
                style={[st.exerciseProgress__gridLine, st['exerciseProgress__gridLine--minor'], { bottom: k.bottom }]}
                pointerEvents="none"
              />
            ))}
            {c.ticks.map(k => (
              <View key={k.key} style={[st.exerciseProgress__gridLine, { bottom: k.bottom }]} pointerEvents="none" />
            ))}
            {c.segments.map(s => (
              <View key={s.key} style={[st.exerciseProgress__segment, s.style]} pointerEvents="none" />
            ))}
            {c.points.map(
              p =>
                p.showDot && (
                  <View
                    key={p.key}
                    style={[st.exerciseProgress__dot, p.dot, p.active && st['exerciseProgress__dot--active']]}
                    pointerEvents="none"
                  />
                ),
            )}
            {c.points.map(p => (
              <Pressable
                key={p.key}
                style={[st.exerciseProgress__hit, p.hit]}
                onPress={p.onPress}
                accessibilityRole="button"
                accessibilityLabel={p.label}
              />
            ))}
            {!!c.goal && (
              <View style={[st.exerciseProgress__goalLine, { bottom: c.goal.bottom }]} pointerEvents="none">
                <View style={st.exerciseProgress__goalLabel}>
                  <Text variant="dim" weight="semibold" tone="success">
                    {c.goal.label}
                  </Text>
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

      <Row gap={4} wrap>
        <Row gap={2}>
          <View style={st['exerciseProgress__swatch--line']} />
          <Text variant="dim">{c.legend.bar}</Text>
        </Row>
        <Row gap={2}>
          <View
            style={[st.exerciseProgress__dot, st['exerciseProgress__dot--active'], st['exerciseProgress__dot--legend']]}
          />
          <Text variant="dim">{c.legend.picked}</Text>
        </Row>
        {!!c.goal && (
          <Row gap={2}>
            <View style={st['exerciseProgress__swatch--goal']} />
            <Text variant="dim">{c.legend.goal}</Text>
          </Row>
        )}
      </Row>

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
    exerciseProgress__yAxis: { width: rem(2.5) },
    exerciseProgress__tickLabel: { position: 'absolute', right: 0, transform: [{ translateY: rem(0.5) }] },
    exerciseProgress__gridLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    'exerciseProgress__gridLine--minor': { opacity: 0.4 },
    exerciseProgress__segment: { position: 'absolute', height: 2, backgroundColor: colors.accent },
    exerciseProgress__dot: {
      position: 'absolute',
      width: rem(0.625),
      height: rem(0.625),
      marginLeft: rem(-0.3125),
      marginTop: rem(-0.3125),
      borderRadius: radius.pill,
      borderWidth: 2,
      borderColor: colors.accent,
      backgroundColor: colors.bg,
    },
    'exerciseProgress__dot--active': {
      width: rem(0.875),
      height: rem(0.875),
      marginLeft: rem(-0.4375),
      marginTop: rem(-0.4375),
      backgroundColor: colors.accent,
    },
    'exerciseProgress__dot--legend': { position: 'relative', marginLeft: 0, marginTop: 0 },
    exerciseProgress__hit: { position: 'absolute', top: 0, bottom: 0, width: touch },
    exerciseProgress__goalLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 2,
      marginBottom: -1,
      backgroundColor: colors.success,
    },
    exerciseProgress__goalLabel: {
      position: 'absolute',
      right: 0,
      bottom: rem(0.125),
      backgroundColor: colors.bg,
      paddingHorizontal: rem(0.25),
    },
    'exerciseProgress__swatch--line': { width: rem(1), height: 2, backgroundColor: colors.accent },
    'exerciseProgress__swatch--goal': {
      width: rem(1),
      height: 2,
      backgroundColor: colors.success,
    },
    exerciseProgress__xAxis: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: rem(0.25),
    },
    exerciseProgress__title: { flex: 1, gap: space[1] },
    exerciseProgress__graph: { flex: 1 },
    exerciseProgress__stats: { alignItems: 'flex-end', gap: rem(0.125) },
  }),
)
