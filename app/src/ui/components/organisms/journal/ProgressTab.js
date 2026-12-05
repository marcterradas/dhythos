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
import { space, makeStyles, rem } from '@/ui/theme'

// Progress tab: filters → totals vs the period before → exercise trend with its weight goal on the chart.
// The weekly goal lives in Saved › Weekly plan. Ranks live in Rankeds, not here.
// Props: data (useJournal), onGoal(goal | {}), onStart, onBrowse
export default function ProgressTab({ data, onGoal, onStart, onBrowse }) {
  const st = useSt()
  const t = useT()
  const p = useProgress(data, { onGoal, onStart, onBrowse })
  return (
    <>
      <View style={[st.progressTab__section, st['progressTab__section--filters']]}>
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
        <View style={st.progressTab__section}>
          <View style={st.progressTab__stats}>
            {p.stats.map(s => (
              <View key={s.label} style={st.progressTab__stat}>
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
        <View style={[st.progressTab__section, st['progressTab__section--last']]}>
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
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.progressTab__chips}>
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
    'progressTab__section--last': { borderBottomWidth: 0 },
    progressTab__section: {
      gap: space[4],
      paddingVertical: space[5],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    'progressTab__section--filters': { gap: space[2], paddingVertical: space[4] },
    progressTab__chips: { gap: space[2] },
    progressTab__stats: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[4], columnGap: space[6] },
    progressTab__stat: { gap: rem(0.125), minWidth: rem(7.5) },
  }),
)
