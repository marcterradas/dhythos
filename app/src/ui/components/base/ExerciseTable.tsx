import { StyleSheet, View } from 'react-native'
import Badge from '@/ui/components/base/Badge'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { space, type Tone, makeStyles, rem } from '@/ui/theme'
import type { ExerciseTableProps as Props, ExerciseRow } from '@/ui/components/types'
import { useT } from '@/ui/i18n'

function useExerciseTable(exercises: ExerciseRow[] = []) {
  const t = useT()
  const rows = exercises.map(ex => ({
    ...ex,
    load: ex.weightKg || t('table.bodyweight'),
    loadTone: (ex.weightKg ? 'default' : 'dim') as Tone,
  }))
  return { rows, t }
}

export default function ExerciseTable({ exercises, kg = false }: Props) {
  const st = useSt()
  const { rows, t } = useExerciseTable(exercises)
  if (!rows.length) return null
  return (
    <View style={st.exerciseTable}>
      <Row gap={2}>
        <View style={st.exerciseTable__name}>
          <Text variant="overline">{t('table.exercise')}</Text>
        </View>
        <View style={st.exerciseTable__count}>
          <Text variant="overline" align="right">
            {t('table.sets')}
          </Text>
        </View>
        <View style={st.exerciseTable__count}>
          <Text variant="overline" align="right">
            {t('table.reps')}
          </Text>
        </View>
        {kg && (
          <View style={st.exerciseTable__load}>
            <Text variant="overline" align="right">
              {t('table.kg')}
            </Text>
          </View>
        )}
      </Row>
      {rows.map(ex => (
        <Row key={ex.name} gap={2}>
          <View style={st.exerciseTable__name}>
            <Row gap={2}>
              <Text variant="body" numberOfLines={1}>
                {ex.name}
              </Text>
              {ex.pr && (
                <Badge tone="accent" variant="solid">
                  {t('table.pr')}
                </Badge>
              )}
            </Row>
          </View>
          <View style={st.exerciseTable__count}>
            <Text variant="body" align="right">
              {ex.sets}
            </Text>
          </View>
          <View style={st.exerciseTable__count}>
            <Text variant="body" align="right">
              {ex.reps}
            </Text>
          </View>
          {kg && (
            <View style={st.exerciseTable__load}>
              <Text variant="body" align="right" tone={ex.loadTone}>
                {ex.load}
              </Text>
            </View>
          )}
        </Row>
      ))}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    exerciseTable: {
      gap: space[2],
      paddingTop: space[3],
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    exerciseTable__name: { flex: 1, minWidth: 0 },
    exerciseTable__count: { width: rem(3) },
    exerciseTable__load: { width: rem(3.25) },
  }),
)
