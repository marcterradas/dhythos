import { useState } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import Icon from '@/ui/components/atoms/Icon'
import IconButton from '@/ui/components/atoms/IconButton'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors, fs, fw, radius, space } from '@/ui/theme'

// One exercise of the active workout: header + set table (SET · PREVIOUS · KG · REPS · RPE · ✓).
// Not a boxed card: a section with a hairline under it, like the rest of the app.
// - ✓ completes the set (may start the rest timer upstream). Tap PREVIOUS to copy last week's set into it.
// - Tap the set number to add a note to that set.
// Field edits go up through onUpdate(nextExercise); other actions → onToggleSet(si), onAddSet(),
// onRemoveSet(si), onCopyLast(si), onRemove().
export default function ExerciseCard({ exercise, index, focus = false, onToggleSet, onAddSet, onRemoveSet, onCopyLast, onRemove, onUpdate }) {
  const [collapsed, setCollapsed] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [openComment, setOpenComment] = useState(null)

  const sets = exercise.sets
  const doneCount = sets.filter(x => x.completed).length
  const done = sets.length > 0 && doneCount === sets.length
  const showBody = focus || !collapsed

  const editSet = (si, patch) => onUpdate?.({ ...exercise, sets: sets.map((x, i) => (i === si ? { ...x, ...patch } : x)) })

  return (
    <View style={[st.section, focus && { borderBottomWidth: 0 }]}>
      <Row gap={3}>
        <View style={[st.index, done && st.indexDone]}>
          {done
            ? <Icon name="checkmark" size={16} color={colors.accentInk} />
            : <Text variant="small" weight="bold">{index + 1}</Text>}
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          {editingName ? (
            <TextInput
              autoFocus
              selectTextOnFocus
              value={exercise.name}
              onChangeText={name => onUpdate?.({ ...exercise, name })}
              onBlur={() => setEditingName(false)}
              onSubmitEditing={() => setEditingName(false)}
              style={st.nameInput}
              accessibilityLabel="Exercise name"
            />
          ) : (
            <Pressable onPress={() => setEditingName(true)} accessibilityRole="button" accessibilityHint="Rename exercise">
              <Text weight="semibold" numberOfLines={1} style={{ fontSize: focus ? fs.xl : fs.lg }}>{exercise.name}</Text>
            </Pressable>
          )}
          {!!exercise.note && <Text variant="dim">{exercise.note}</Text>}
        </View>
        <Text variant="small" weight="semibold" color={done ? colors.text : colors.textDim}>{doneCount}/{sets.length}</Text>
        <IconButton label="Remove exercise" size={32} onPress={onRemove}>
          <Icon name="trash-outline" size={16} color={colors.textDim} />
        </IconButton>
        {!focus && (
          <IconButton label={collapsed ? 'Expand' : 'Collapse'} size={32} onPress={() => setCollapsed(c => !c)}>
            <Icon name={collapsed ? 'chevron-down' : 'chevron-up'} size={16} color={colors.textDim} />
          </IconButton>
        )}
      </Row>

      {showBody && (
        <View style={{ gap: space[1] }}>
          <Row gap={2} style={st.headRow}>
            <Text variant="overline" style={st.cNum}>Set</Text>
            <Text variant="overline" style={st.cPrev}>Previous</Text>
            <Text variant="overline" align="center" style={st.cFlex}>Kg</Text>
            <Text variant="overline" align="center" style={st.cFlex}>Reps</Text>
            <Text variant="overline" align="center" style={st.cRpe}>RPE</Text>
            <View style={st.cCheck} />
          </Row>

          {sets.map((set, si) => {
            const last = exercise.lastWeek?.[si]
            const ro = !!set.completed
            return (
              <View key={set.id}>
                <Row gap={2} style={[st.setRow, ro && st.setDone]}>
                  <Pressable style={st.cNum} onPress={() => setOpenComment(o => (o === si ? null : si))} accessibilityRole="button" accessibilityLabel={`Set ${si + 1} note`}>
                    <Text variant="small" weight="semibold">{si + 1}</Text>
                    {!!set.comment && <View style={st.noteDot} />}
                  </Pressable>
                  <Pressable style={st.cPrev} onPress={() => last && onCopyLast?.(si)} disabled={!last || ro}
                    accessibilityRole="button" accessibilityLabel={last ? `Copy last week: ${last.weight} kg × ${last.reps}` : 'No previous set'}>
                    <Text variant="dim" color={last ? colors.textMuted : colors.textDim}>{last ? `${last.weight} × ${last.reps}` : '—'}</Text>
                  </Pressable>
                  <TextInput value={String(set.weight)} onChangeText={t => editSet(si, { weight: t })} keyboardType="decimal-pad" editable={!ro}
                    style={[st.input, st.cFlex, ro && st.inputDone]} accessibilityLabel={`Set ${si + 1} kg`} />
                  <TextInput value={String(set.reps)} onChangeText={t => editSet(si, { reps: t })} keyboardType="number-pad" editable={!ro}
                    style={[st.input, st.cFlex, ro && st.inputDone]} accessibilityLabel={`Set ${si + 1} reps`} />
                  <TextInput value={String(set.rpe)} onChangeText={t => editSet(si, { rpe: t })} keyboardType="decimal-pad" editable={!ro}
                    style={[st.input, st.cRpe, ro && st.inputDone]} accessibilityLabel={`Set ${si + 1} RPE`} />
                  <Pressable style={[st.cCheck, st.check, ro && st.checkOn]} onPress={() => onToggleSet?.(si)}
                    accessibilityRole="checkbox" accessibilityState={{ checked: ro }} accessibilityLabel={`Complete set ${si + 1}`}>
                    <Icon name="checkmark" size={18} color={ro ? colors.accentInk : colors.textDim} />
                  </Pressable>
                </Row>

                {openComment === si && (
                  <TextInput
                    multiline
                    value={set.comment}
                    onChangeText={comment => editSet(si, { comment })}
                    placeholder="How did it feel? Any cues?"
                    placeholderTextColor={colors.textDim}
                    style={st.comment}
                    accessibilityLabel={`Set ${si + 1} note`}
                  />
                )}
              </View>
            )
          })}

          <Row gap={2} style={{ marginTop: space[2] }}>
            <Pressable style={st.textBtn} onPress={onAddSet} accessibilityRole="button">
              <Text variant="small" weight="semibold" color={colors.textMuted}>+ Add set</Text>
            </Pressable>
            {sets.length > 0 && !sets.at(-1).completed && (
              <Pressable style={st.textBtn} onPress={() => onRemoveSet?.(sets.length - 1)} accessibilityRole="button">
                <Text variant="small" color={colors.textDim}>Remove last</Text>
              </Pressable>
            )}
          </Row>
        </View>
      )}
    </View>
  )
}

const st = StyleSheet.create({
  section: { gap: space[3], paddingVertical: space[5], borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  index: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  indexDone: { backgroundColor: colors.accent },
  nameInput: { color: colors.text, fontSize: fs.lg, fontWeight: fw.semibold, paddingVertical: 2, borderBottomWidth: 1, borderBottomColor: colors.accent },

  headRow: { paddingHorizontal: space[2] },
  setRow: { paddingVertical: space[1], paddingHorizontal: space[2], borderRadius: radius.md, minHeight: 48 },
  setDone: { backgroundColor: colors.surface },
  cNum: { width: 28, alignItems: 'center', justifyContent: 'center' },
  cPrev: { width: 72, justifyContent: 'center' },
  cFlex: { flex: 1, minWidth: 0 },
  cRpe: { width: 48 },
  cCheck: { width: 40 },

  noteDot: { position: 'absolute', top: 0, right: 4, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.accent },
  input: {
    height: 40, borderRadius: radius.sm, backgroundColor: colors.surface2, color: colors.text, textAlign: 'center',
    fontSize: fs.md, fontWeight: fw.semibold, fontVariant: ['tabular-nums'],
  },
  inputDone: { backgroundColor: 'transparent', color: colors.textMuted },
  check: { height: 40, borderRadius: radius.sm, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.accent },

  comment: {
    marginTop: space[1], marginLeft: 28 + space[4], backgroundColor: colors.surface, borderRadius: radius.sm, color: colors.text,
    paddingVertical: space[2], paddingHorizontal: space[3], fontSize: fs.sm, minHeight: 48, textAlignVertical: 'top',
  },
  textBtn: { minHeight: 40, justifyContent: 'center', paddingHorizontal: space[2] },
})
