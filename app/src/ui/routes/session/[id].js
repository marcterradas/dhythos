import { StyleSheet, View } from 'react-native'
import {
  Button,
  Chip,
  EmptyState,
  IconButton,
  Input,
  Row,
  Screen,
  Sheet,
  StatRow,
  Text,
  WorkoutCharts,
} from '@/ui/components'
import { useWorkoutDetail } from '@/ui/hooks/useWorkoutDetail'
import { useLocalSearchParams } from 'expo-router'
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
          <Button href="/journal">Go to Journal</Button>
        </EmptyState>
      </Screen>
    )
  }

  const v = d.view
  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <Row gap={1}>
          <IconButton icon="back" label="Back" onPress={d.back} />
          <View style={st.grow} />
          <IconButton icon="share-outline" label="Share summary" onPress={d.share} />
          <IconButton icon="create-outline" label="Edit notes" onPress={d.startEdit} />
          <IconButton icon="trash-outline" label="Delete workout" onPress={d.askDelete} />
        </Row>

        <View style={st.section}>
          <Text variant="h1">{v.title}</Text>
          <Text variant="dim">{v.sub}</Text>
          <StatRow stats={v.stats} />
          {!!v.prs && <Text variant="small">{v.prs}</Text>}
          {!!v.rankeds && (
            <Row gap={2}>
              <Text variant="muted" fill>
                {v.rankeds.text}
              </Text>
              <Button variant="secondary" size="sm" onPress={d.toggleVideo}>
                {v.rankeds.action}
              </Button>
            </Row>
          )}
        </View>

        {d.confirmDelete && (
          <View style={st.confirm}>
            <Text weight="semibold">Delete this workout?</Text>
            <Text variant="muted">Its sets, notes and stats go away. This can’t be undone.</Text>
            <Row>
              <Button variant="danger" fill onPress={d.remove}>
                Delete
              </Button>
              <Button variant="secondary" fill onPress={d.cancelDelete}>
                Keep
              </Button>
            </Row>
          </View>
        )}

        {v.exercises.length > 0 && (
          <View style={st.section}>
            {v.exercises.map(x => (
              <View key={x.name} style={st.exercise}>
                <Text weight="semibold">{x.name}</Text>
                <Text variant="small" tone="muted">
                  {x.sets}
                </Text>
              </View>
            ))}
          </View>
        )}

        {v.hasPrivate && (
          <View style={st.section}>
            <Text variant="overline">Private</Text>
            {!!v.felt && <Text variant="small">{v.felt}</Text>}
            {!!v.note && <Text tone="muted">{v.note}</Text>}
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
              {d.feelings.map(f => (
                <Chip key={f.label} size="sm" active={f.active} onPress={f.onPress}>
                  {f.label}
                </Chip>
              ))}
            </Row>
            <Input label="Private note" value={d.form.notes} onChangeText={t => d.setField('notes', t)} multiline />
            <Button onPress={d.saveEdit}>Save</Button>
          </>
        )}
      </Sheet>
    </View>
  )
}

const st = StyleSheet.create({
  grow: { flex: 1 },
  exercise: { gap: 2 },
  section: {
    gap: space[3],
    paddingVertical: space[5],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  confirm: { gap: space[2], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
})
