import { StyleSheet, View } from 'react-native'
import EmptyState from '@/ui/components/base/EmptyState'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import SectionTitle from '@/ui/components/base/SectionTitle'
import Select from '@/ui/components/base/Select'
import ExerciseProgress from '@/ui/components/organisms/ExerciseProgress'
import { useWide } from '@/ui/hooks/useWide'
import { useProgress } from '@/ui/hooks/useProgress'
import { useT } from '@/ui/i18n'
import { space, makeStyles } from '@/ui/theme'

// Progress under the Journal calendar: period + sport selects → exercise trend with its weight goal on the chart.
// The chart follows the selected day (`day`, from dayInfo): it remounts per day and opens on that day's first exercise.
// Props: data (useJournal), day, onGoal(goal | {})
export default function ProgressSection({ data, day, onGoal }) {
  const st = useSt()
  const split = useWide('split')
  const p = useProgress(data, day)
  const t = useT()
  if (p.isNew)
    return (
      <View style={[st.progressSection, split && st['progressSection--split']]}>
        <SectionTitle>{p.title}</SectionTitle>
        <EmptyState icon="trending-up-outline" title={t('progress.firstTitle')} description={t('progress.firstText')} />
      </View>
    )
  return (
    <View style={[st.progressSection, split && st['progressSection--split']]}>
      <SectionTitle>{p.title}</SectionTitle>
      <Row gap={2} wrap>
        <Select label={p.periodLabel} options={p.periods} />
        <Select label={p.sportLabel} options={p.sports} />
      </Row>
      {!!p.emptyText && <Text variant="dim">{p.emptyText}</Text>}
      {p.series.length > 0 && (
        <ExerciseProgress key={day.key} series={p.series} initialId={p.initialId} goals={data.goals} onGoal={onGoal} />
      )}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    progressSection: {
      gap: space[4],
      paddingVertical: space[5],
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.borderStrong,
    },
    'progressSection--split': { borderTopWidth: 0 },
  }),
)
