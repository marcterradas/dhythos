import { StyleSheet, View } from 'react-native'
import Badge from '@/ui/components/base/Badge'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { space, makeStyles } from '@/ui/theme'
import type { ExerciseTableProps as Props, ExerciseRow } from '@/ui/components/types'
import { useT } from '@/ui/i18n'

function useExerciseTable(exercises: ExerciseRow[] = [], kg: boolean) {
  const t = useT()
  const rows = exercises.map(ex => {
    const load = ex.weightKg ? `${ex.weightKg} kg` : t('table.bodyweight')
    return { ...ex, detail: `${ex.sets} × ${ex.reps}${kg ? ` · ${load}` : ''}` }
  })
  return { rows, prLabel: t('table.pr') }
}

export default function ExerciseTable({ exercises, kg = false }: Props) {
  const st = useSt()
  const { rows, prLabel } = useExerciseTable(exercises, kg)
  if (!rows.length) return null
  return (
    <View style={st.exerciseTable}>
      {rows.map(ex => (
        <Row key={ex.name} gap={3}>
          <View style={st.exerciseTable__name}>
            <Row gap={2}>
              <Text numberOfLines={1}>{ex.name}</Text>
              {ex.pr && (
                <Badge tone="accent" variant="solid">
                  {prLabel}
                </Badge>
              )}
            </Row>
          </View>
          <Text variant="muted">{ex.detail}</Text>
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
  }),
)
