import { StyleSheet, View } from 'react-native'
import { Button, Chip, EmptyState, IconButton, Input, Row, Screen, Sheet, StatRow, Text, WorkoutCharts } from '@/ui/components'
import { useWorkoutDetail } from '@/ui/hooks/useWorkoutDetail'
import { router, useLocalSearchParams } from 'expo-router'
import { SATISFACTION } from 'shared/domain/session'
import { colors, radius, space } from '@/ui/theme'

// Completed workout (brief §6.8): header, sets, private reflection, the three charts; owner can edit notes or delete.
export default function SessionScreen() {
  const { id } = useLocalSearchParams()
  const d = useWorkoutDetail(id)

  if (d.loading) return <Screen />
  if (d.missing) {
    return (
      <Screen>
        <EmptyState icon="search-outline" title="Workout not found" description="It was deleted or never saved.">
          <Button onPress={() => router.replace('/journal')}>Go to Journal</Button>
        </EmptyState>
      </Screen>
    )
  }

  const v = d.view
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Row gap={1}>
          <IconButton icon="back" label="Back" onPress={() => router.back()} />
          <View style={{ flex: 1 }} />
          <IconButton icon="share-outline" label="Share summary" onPress={d.share} />
          <IconButton icon="create-outline" label="Edit notes" onPress={d.startEdit} />
          <IconButton icon="trash-outline" label="Delete workout" onPress={d.askDelete} />
        </Row>

        <View style={st.section}>
          <Text variant="h1">{v.title}</Text>
          <Text variant="dim">{v.sub}</Text>
          <StatRow stats={v.stats} />
          {!!v.prs && <Text variant="small">New best: {v.prs}</Text>}
        </View>

        {d.confirmDelete && (
          <View style={st.confirm}>
            <Text weight="semibold">Delete this workout?</Text>
            <Text variant="muted">Its sets, notes and stats go away. This can't be undone.</Text>
            <Row>
              <Button variant="danger" style={{ flex: 1 }} onPress={d.remove}>Delete</Button>
              <Button variant="secondary" style={{ flex: 1 }} onPress={d.cancelDelete}>Keep</Button>
            </Row>
          </View>
        )}

        {v.exercises.length > 0 && (
          <View style={st.section}>
            {v.exercises.map(x => (
              <View key={x.name} style={{ gap: 2 }}>
                <Text weight="semibold">{x.name}</Text>
                <Text variant="small" color={colors.textMuted} style={st.nums}>{x.sets}</Text>
              </View>
            ))}
          </View>
        )}

        {(v.felt || v.note) && (
          <View style={st.section}>
            <Text variant="overline">Private</Text>
            {!!v.felt && <Text variant="small">Felt: {v.felt}</Text>}
            {!!v.note && <Text color={colors.textMuted}>{v.note}</Text>}
          </View>
        )}

        {!!v.charts && <WorkoutCharts charts={v.charts} />}
      </Screen>

      <Sheet visible={!!d.form} onClose={d.cancelEdit} overline="Workout" title="Edit notes">
        {!!d.form && (
          <>
            <Input label="Title" value={d.form.title} error={d.error} onChangeText={t => d.setField('title', t)} />
            <Text variant="label">How did it feel?</Text>
            <Row wrap gap={2}>
              {SATISFACTION.map((label, i) => (
                <Chip key={label} size="sm" active={d.form.satisfaction === i + 1} onPress={() => d.toggleSatisfaction(i + 1)}>{label}</Chip>
              ))}
            </Row>
            <Input label="Private note" value={d.form.notes} onChangeText={t => d.setField('notes', t)} multiline style={{ minHeight: 72, textAlignVertical: 'top' }} />
            <Button onPress={d.saveEdit}>Save</Button>
          </>
        )}
      </Sheet>
    </View>
  )
}

const st = StyleSheet.create({
  section: { gap: space[3], paddingVertical: space[5], borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  confirm: { gap: space[2], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
  nums: { fontVariant: ['tabular-nums'] },
})
