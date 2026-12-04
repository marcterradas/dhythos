import { StyleSheet, View } from 'react-native'
import Text from '@/ui/components/base/Text'
import BarRow from '@/ui/components/base/BarRow'
import SectionTitle from '@/ui/components/base/SectionTitle'
import { space, makeStyles } from '@/ui/theme'
import { useT } from '@/ui/i18n'

// The three session charts of a completed workout (brief §6.8). Display-ready data from useWorkoutDetail.
// Props: charts { volume, compare, best }
export default function WorkoutCharts({ charts: { volume, compare, best } }) {
  const st = useSt()
  const t = useT()
  return (
    <>
      <View style={st.workoutCharts__section}>
        <SectionTitle meta={t('charts.volumeMeta')}>{t('charts.volume')}</SectionTitle>
        {volume.bars.map(b => (
          <BarRow key={b.label} {...b} />
        ))}
        {volume.reps.map(r => (
          <BarRow key={r.label} label={r.label} value={r.value} />
        ))}
        {!volume.bars.length && <Text variant="muted">{t('charts.noLoaded')}</Text>}
        {!!volume.other && <Text variant="dim">{t('charts.notInVolume', { names: volume.other })}</Text>}
        <Text variant="dim">{t('charts.volumeNote')}</Text>
      </View>

      <View style={st.workoutCharts__section}>
        <SectionTitle meta={t('stat.volume')}>{t('charts.vsPrev')}</SectionTitle>
        {compare.rows.map(r => (
          <BarRow key={r.label} {...r} />
        ))}
        {!compare.rows.length && <Text variant="muted">{t('charts.nothingCompare')}</Text>}
        <Text variant="dim">{compare.caption}</Text>
      </View>

      <View style={[st.workoutCharts__section, st['workoutCharts__section--last']]}>
        <SectionTitle meta={t('charts.estimated')}>{t('charts.ofBest')}</SectionTitle>
        {best.map(b => (
          <BarRow key={b.label} label={b.label} value={b.value} pct={b.pct} tag={b.tag} caption={b.detail} />
        ))}
        {!best.length && <Text variant="muted">{t('charts.noComparable')}</Text>}
        <Text variant="dim">{t('charts.bestNote')}</Text>
      </View>
    </>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    workoutCharts__section: {
      gap: space[2],
      paddingVertical: space[5],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    'workoutCharts__section--last': { borderBottomWidth: 0 },
  }),
)
