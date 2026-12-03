import { StyleSheet, TextInput, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { Button, Chip, EmptyState, ExercisePicker, IconButton, Input, Row, Screen, Text } from '@/ui/components'
import { useRoutineEditor } from '@/ui/hooks/useRoutineEditor'
import { colors, fs, fw, radius, space } from '@/ui/theme'

// Routine editor (brief §6.9). `/routine/new` creates; `/routine/<id>` edits. Template only: history never changes.
export default function RoutineScreen() {
  const { id } = useLocalSearchParams()
  const r = useRoutineEditor(String(id))

  if (r.loading) return <Screen />
  if (r.missing) {
    return (
      <Screen>
        <EmptyState icon="search-outline" title="Routine not found" description="It was deleted.">
          <Button href="/journal?tab=saved">Go to routines</Button>
        </EmptyState>
      </Screen>
    )
  }

  return (
    <View style={st.screen}>
      <Screen style={st.body}>
        <Row gap={2}>
          <IconButton icon="back" label="Cancel" onPress={r.cancel} />
          <Text variant="h2" fill>
            {r.title}
          </Text>
          <Button size="sm" onPress={r.save} disabled={r.saving}>
            Save
          </Button>
        </Row>

        {!!r.fromLabel && <Text variant="dim">{r.fromLabel}</Text>}
        <Input label="Name" error={r.errors.title} placeholder="Push — chest & triceps" {...r.field('title')} />
        <View style={st.group}>
          <Text variant="label">Sport</Text>
          <Row wrap gap={2}>
            {r.sports.map(s => (
              <Chip key={s.id} size="sm" active={s.active} onPress={s.onPress}>
                {s.label}
              </Chip>
            ))}
          </Row>
        </View>
        <Input
          label="Duration (min)"
          keyboardType="number-pad"
          error={r.errors.durationMin}
          {...r.field('durationMin')}
        />
        <Input label="Notes (optional)" multiline placeholder="Cues, warm-up, progression…" {...r.field('notes')} />

        <View style={st.group}>
          <Text variant="label">Exercises</Text>
          {r.noExercises && <Text variant="muted">{r.errors.exercises ?? 'No exercises yet.'}</Text>}
          {r.lines.map(l => (
            <View key={l.key} style={st.line}>
              <Row gap={2}>
                <Text weight="semibold" fill numberOfLines={1}>
                  {l.name}
                </Text>
                {!!l.up && <IconButton icon="arrow-up" label={`Move ${l.name} up`} onPress={l.up} />}
                {!!l.down && <IconButton icon="arrow-down" label={`Move ${l.name} down`} onPress={l.down} />}
                <IconButton icon="close" label={`Remove ${l.name}`} onPress={l.remove} />
              </Row>
              <Row gap={2} wrap>
                <Row gap={1}>
                  <Button variant="secondary" size="sm" onPress={l.less} accessibilityLabel={`Fewer sets of ${l.name}`}>
                    −
                  </Button>
                  <View style={st.sets}>
                    <Text weight="semibold" align="center">
                      {l.sets}
                    </Text>
                  </View>
                  <Button variant="secondary" size="sm" onPress={l.more} accessibilityLabel={`More sets of ${l.name}`}>
                    +
                  </Button>
                </Row>
                <TextInput
                  value={l.reps}
                  onChangeText={l.setReps}
                  placeholder="Target: 8-10, 60s…"
                  placeholderTextColor={colors.textDim}
                  style={st.reps}
                  accessibilityLabel={`${l.name} target`}
                />
                <Button variant="secondary" size="sm" onPress={l.cycleRest}>
                  {l.rest}
                </Button>
              </Row>
              {!!l.error && (
                <Text variant="dim" tone="danger">
                  {l.error}
                </Text>
              )}
            </View>
          ))}
          <Button variant="secondary" onPress={r.openPicker}>
            + Add exercises
          </Button>
        </View>

        {!r.isNew && !r.confirmDelete && (
          <Button variant="ghost" onPress={r.askDelete}>
            Delete routine
          </Button>
        )}
        {r.confirmDelete && (
          <View style={st.confirm}>
            <Text weight="semibold">Delete this routine?</Text>
            <Text variant="muted">It leaves your future plan days. Workouts you already logged stay as they are.</Text>
            <Row>
              <Button variant="danger" fill onPress={r.remove}>
                Delete
              </Button>
              <Button variant="secondary" fill onPress={r.keep}>
                Keep
              </Button>
            </Row>
          </View>
        )}
      </Screen>
      <ExercisePicker {...r.picker} />
    </View>
  )
}

const st = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { gap: space[4], paddingBottom: space[10] },
  group: { gap: space[2] },
  line: {
    gap: space[2],
    paddingVertical: space[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  sets: { minWidth: 56 },
  reps: {
    flex: 1,
    minWidth: 120,
    height: 36,
    backgroundColor: colors.surface2,
    color: colors.text,
    borderRadius: radius.sm,
    paddingHorizontal: space[3],
    fontSize: fs.sm,
    fontWeight: fw.semibold,
  },
  confirm: { gap: space[2], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
})
