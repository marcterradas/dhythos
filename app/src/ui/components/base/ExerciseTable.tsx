import { StyleSheet, View } from 'react-native'
import Badge from '@/ui/components/base/Badge'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { space, type Tone, makeStyles } from '@/ui/theme'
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
    <View style={st.table}>
      <Row gap={2}>
        <View style={st.name}>
          <Text variant="overline">{t('table.exercise')}</Text>
        </View>
        <View style={st.num}>
          <Text variant="overline" align="right">
            {t('table.sets')}
          </Text>
        </View>
        <View style={st.num}>
          <Text variant="overline" align="right">
            {t('table.reps')}
          </Text>
        </View>
        {kg && (
          <View style={st.kg}>
            <Text variant="overline" align="right">
              {t('table.kg')}
            </Text>
          </View>
        )}
      </Row>
      {rows.map(ex => (
        <Row key={ex.name} gap={2}>
          <View style={st.name}>
            <Row gap={2}>
              <Text variant="small" numberOfLines={1}>
                {ex.name}
              </Text>
              {ex.pr && (
                <Badge tone="accent" variant="solid">
                  {t('table.pr')}
                </Badge>
              )}
            </Row>
          </View>
          <View style={st.num}>
            <Text variant="small" align="right">
              {ex.sets}
            </Text>
          </View>
          <View style={st.num}>
            <Text variant="small" align="right">
              {ex.reps}
            </Text>
          </View>
          {kg && (
            <View style={st.kg}>
              <Text variant="small" align="right" tone={ex.loadTone}>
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
    table: {
      gap: space[2],
      paddingTop: space[3],
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    name: { flex: 1, minWidth: 0 },
    num: { width: 48 },
    kg: { width: 52 },
  }),
)
