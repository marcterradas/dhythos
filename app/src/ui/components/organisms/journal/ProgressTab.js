import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import EmptyState from '@/ui/components/base/EmptyState'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import SectionTitle from '@/ui/components/base/SectionTitle'
import ExerciseProgress from '@/ui/components/organisms/ExerciseProgress'
import { useProgress } from '@/ui/hooks/useProgress'
import { useT } from '@/ui/i18n'
import { radius, space, makeStyles } from '@/ui/theme'

// Progress tab: filters → totals vs the period before → exercise trend → goals. Ranks live in Rankeds, not here.
// Props: data (useJournal), onGoal(goal | {}), onStart, onBrowse
export default function ProgressTab({ data, onGoal, onStart, onBrowse }) {
  const st = useSt()
  const t = useT()
  const p = useProgress(data, { onGoal, onStart, onBrowse })
  return (
    <>
      <View style={[st.section, st.filters]}>
        <ChipRow items={p.periods} />
        <ChipRow items={p.sports} />
      </View>

      {p.empty ? (
        <EmptyState icon="stats-chart-outline" title={p.emptyTitle} description={p.emptyText}>
          <Row gap={2}>
            <Button onPress={p.onStart}>{p.startLabel}</Button>
            <Button variant="secondary" onPress={p.onBrowse}>
              {p.browseLabel}
            </Button>
          </Row>
        </EmptyState>
      ) : (
        <View style={st.section}>
          <View style={st.stats}>
            {p.stats.map(s => (
              <View key={s.label} style={st.stat}>
                <Text variant="dim">{s.label}</Text>
                <Text variant="h3">{s.value}</Text>
                {!!s.delta && <Text variant="dim">{s.delta}</Text>}
              </View>
            ))}
          </View>
          {!!p.compareNote && <Text variant="dim">{p.compareNote}</Text>}
        </View>
      )}

      {p.series.length > 0 && (
        <View style={st.section}>
          <SectionTitle>{t('progress.exercise')}</SectionTitle>
          <ExerciseProgress series={p.series} />
        </View>
      )}

      <View style={[st.section, st.last]}>
        <SectionTitle meta={p.goalsMeta} action={p.newGoal} onAction={p.onNewGoal}>
          {t('progress.goals')}
        </SectionTitle>
        {p.goals.map(g => (
          <Pressable key={g.id} onPress={g.onPress} style={[st.goal, g.paused && st.paused]} accessibilityRole="button">
            <Row justify="space-between" gap={3} align="flex-start">
              <View style={st.grow}>
                <Text variant="small" weight="semibold">
                  {g.title}
                </Text>
                <Text variant="dim">{g.progress}</Text>
                {!!g.due && <Text variant="dim">{g.due}</Text>}
              </View>
              <Text variant="small" weight="semibold" tone={g.reached ? 'accent' : 'default'}>
                {g.paused ? t('goal.paused') : `${g.pct}%`}
              </Text>
            </Row>
            <View
              style={st.track}
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: 100, now: g.pct }}
            >
              <View style={[st.fill, { width: g.width }]} />
            </View>
          </Pressable>
        ))}
      </View>
    </>
  )
}

function ChipRow({ items }) {
  const st = useSt()
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chips}>
      {items.map(i => (
        <Chip key={i.id} size="sm" active={i.active} onPress={i.onPress}>
          {i.label}
        </Chip>
      ))}
    </ScrollView>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    last: { borderBottomWidth: 0 },
    section: {
      gap: space[4],
      paddingVertical: space[5],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    filters: { gap: space[2], paddingVertical: space[4] },
    chips: { gap: space[2] },
    stats: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[4], columnGap: space[6] },
    stat: { gap: 2, minWidth: 120 },
    goal: { gap: space[2], minHeight: 44 },
    paused: { opacity: 0.6 },
    grow: { flex: 1, gap: 2 },
    track: { height: 4, backgroundColor: colors.surface2, borderRadius: radius.pill, overflow: 'hidden' },
    fill: { height: '100%', backgroundColor: colors.accent, borderRadius: radius.pill },
  }),
)
