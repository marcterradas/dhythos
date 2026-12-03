import { ScrollView, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import EmptyState from '@/ui/components/base/EmptyState'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import SectionTitle from '@/ui/components/base/SectionTitle'
import ExerciseProgress from '@/ui/components/organisms/ExerciseProgress'
import { useProgress } from '@/ui/hooks/useProgress'
import { useT } from '@/ui/i18n'
import { space, makeStyles } from '@/ui/theme'

// Progress tab: filters → totals vs the period before → exercise trend with its weight goal on the chart.
// The weekly goal lives in Saved › Weekly plan. Ranks live in Rankeds, not here.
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
        <View style={[st.section, st.last]}>
          <SectionTitle>{t('progress.exercise')}</SectionTitle>
          <ExerciseProgress series={p.series} goals={data.goals} onGoal={onGoal} />
        </View>
      )}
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
  }),
)
