import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Icon from '@/ui/components/atoms/Icon'
import IconButton from '@/ui/components/atoms/IconButton'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors, fs, fw, radius, space } from '@/ui/theme'
import { useExerciseCard } from '@/ui/hooks/useExerciseCard'

// One exercise of the active workout: header + set table (SET · PREVIOUS · <mode columns> · ✓). Brief §6.4.
// Section with a hairline under it, not a boxed card.
// - ✓ completes a set only when its values are valid (errors come back via `errors`); tap again to undo.
// - Tap PREVIOUS to copy last session's set into the row (never completes it). Tap the set number for a note.
// Props: exercise, index, focus, errors ({ [setId]: { field: msg } }), first, last,
// onUpdate(next), onToggleSet(si), onAddSet(), onRemoveSet(si), onCopyPrevious(si), onMove(delta), onRemove()
export default function ExerciseCard(props) {
  const { exercise, index, focus = false, first, last, onAddSet, onRemoveSet, onMove } = props
  const c = useExerciseCard({ ...props, errors: props.errors ?? {} })
  return (
    <View style={[st.section, focus && st.flat]}>
      <Row gap={3}>
        <View style={[st.index, c.done && st.indexDone]}>
          {c.done ? <Icon name="checkmark" size={16} color={colors.accentInk} /> : <Text variant="small" weight="bold">{index + 1}</Text>}
        </View>
        <View style={st.grow}>
          {c.editingName ? (
            <TextInput autoFocus selectTextOnFocus value={exercise.name} onChangeText={c.rename}
              onBlur={c.endRename} onSubmitEditing={c.endRename} style={st.nameInput} accessibilityLabel="Exercise name" />
          ) : (
            <Pressable onPress={c.startRename} accessibilityRole="button" accessibilityHint="Rename exercise">
              <Text weight="semibold" numberOfLines={1} style={focus ? st.nameFocus : st.name}>{exercise.name}</Text>
            </Pressable>
          )}
          <Row gap={2} style={st.toggles}>
            <Button variant="secondary" size="sm" onPress={c.cycleMode} disabled={c.modeLocked} color={colors.textMuted} accessibilityLabel={c.modeA11y}>{c.modeLabel}</Button>
            <Button variant="secondary" size="sm" onPress={c.cycleRest} color={colors.textMuted} accessibilityLabel={c.restA11y}>{c.restLabel}</Button>
          </Row>
        </View>
        <Text variant="small" weight="semibold" color={c.done ? colors.text : colors.textDim}>{c.count}</Text>
        {!focus && (
          <IconButton label={c.collapsed ? 'Expand' : 'Collapse'} size={32} onPress={c.toggleCollapsed}>
            <Icon name={c.collapsed ? 'chevron-down' : 'chevron-up'} size={16} color={colors.textDim} />
          </IconButton>
        )}
      </Row>

      {c.showBody && (
        <View style={{ gap: space[1] }}>
          <Row gap={2} style={st.headRow}>
            <Text variant="overline" style={st.cNum}>Set</Text>
            <Text variant="overline" style={st.cPrev}>Previous</Text>
            {c.columns.map(col => (
              <Text key={col.key} variant="overline" align="center" style={col.rpe ? st.cRpe : st.cFlex} numberOfLines={1}>{col.label}</Text>
            ))}
            <View style={st.cCheck} />
          </Row>

          {c.rows.map(r => (
            <View key={r.key}>
              <Row gap={2} style={[st.setRow, r.done && st.setDone]}>
                <Pressable style={st.cNum} onPress={r.toggleNote} accessibilityRole="button" accessibilityLabel={`Set ${r.n} note`}>
                  <Text variant="small" weight="semibold">{r.n}</Text>
                  {r.hasNote && <View style={st.noteDot} />}
                </Pressable>
                <Pressable style={st.cPrev} onPress={r.copyPrev} disabled={!r.hasPrev || r.done} accessibilityRole="button" accessibilityLabel={r.prevA11y}>
                  <Text variant="dim" color={r.hasPrev ? colors.textMuted : colors.textDim} numberOfLines={1}>{r.prev}</Text>
                </Pressable>
                {r.inputs.map(i => (
                  <TextInput
                    key={i.key}
                    value={i.value}
                    onChangeText={i.onChange}
                    placeholder={i.placeholder}
                    placeholderTextColor={colors.textDim}
                    keyboardType={i.keyboard}
                    editable={!r.done}
                    style={[st.input, i.rpe ? st.cRpe : st.cFlex, r.done && st.inputDone, i.error && st.inputErr]}
                    accessibilityLabel={i.a11y}
                  />
                ))}
                <Pressable style={[st.cCheck, st.check, r.done && st.checkOn]} onPress={r.toggle}
                  accessibilityRole="checkbox" accessibilityState={{ checked: r.done }} accessibilityLabel={`Complete set ${r.n}`}>
                  <Icon name="checkmark" size={18} color={r.done ? colors.accentInk : colors.textDim} />
                </Pressable>
              </Row>
              {!!r.error && <Text variant="dim" color={colors.danger} style={st.errText}>{r.error}</Text>}
              {r.noteOpen && (
                <TextInput multiline value={r.note} onChangeText={r.setNote} placeholder="How did it feel? Any cues?"
                  placeholderTextColor={colors.textDim} style={st.note} accessibilityLabel={`Set ${r.n} note`} />
              )}
            </View>
          ))}

          {c.confirmRemove ? (
            <Row gap={2} style={st.confirm}>
              <Text variant="small" style={st.grow}>{c.confirmText}</Text>
              <Button variant="danger" size="sm" onPress={props.onRemove}>Remove</Button>
              <Button variant="secondary" size="sm" onPress={c.keep}>Keep</Button>
            </Row>
          ) : (
            <Row gap={2} style={st.toggles}>
              <Button variant="secondary" size="sm" onPress={onAddSet}>+ Add set</Button>
              {c.canRemoveLast && <Button variant="ghost" size="sm" onPress={() => onRemoveSet(exercise.sets.length - 1)}>Remove last</Button>}
              <View style={st.grow} />
              {!first && <IconButton icon="arrow-up" label="Move exercise up" size={32} onPress={() => onMove(-1)} />}
              {!last && <IconButton icon="arrow-down" label="Move exercise down" size={32} onPress={() => onMove(1)} />}
              <IconButton label="Remove exercise" size={32} onPress={c.remove}>
                <Icon name="trash-outline" size={16} color={colors.textDim} />
              </IconButton>
            </Row>
          )}
        </View>
      )}
    </View>
  )
}

const st = StyleSheet.create({
  flat: { borderBottomWidth: 0 },
  grow: { flex: 1, minWidth: 0 },
  name: { fontSize: fs.lg },
  nameFocus: { fontSize: fs.xl },
  toggles: { marginTop: space[2] },
  section: { gap: space[3], paddingVertical: space[5], borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  index: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  indexDone: { backgroundColor: colors.accent },
  nameInput: { color: colors.text, fontSize: fs.lg, fontWeight: fw.semibold, paddingVertical: 2, borderBottomWidth: 1, borderBottomColor: colors.accent },

  headRow: { paddingHorizontal: space[2] },
  setRow: { paddingVertical: space[1], paddingHorizontal: space[2], borderRadius: radius.md, minHeight: 48 },
  setDone: { backgroundColor: colors.surface },
  cNum: { width: 28, alignItems: 'center', justifyContent: 'center' },
  cPrev: { width: 88, justifyContent: 'center' },
  cFlex: { flex: 1, minWidth: 0 },
  cRpe: { width: 48 },
  cCheck: { width: 40 },

  noteDot: { position: 'absolute', top: 0, right: 4, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.accent },
  input: {
    height: 40, borderRadius: radius.sm, backgroundColor: colors.surface2, color: colors.text, textAlign: 'center',
    fontSize: fs.md, fontWeight: fw.semibold, fontVariant: ['tabular-nums'], borderWidth: 1, borderColor: 'transparent',
  },
  inputDone: { backgroundColor: 'transparent', color: colors.textMuted },
  inputErr: { borderColor: colors.danger },
  errText: { marginLeft: 28 + space[4], marginTop: 2 },
  check: { height: 40, borderRadius: radius.sm, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.accent },

  note: {
    marginTop: space[1], marginLeft: 28 + space[4], backgroundColor: colors.surface, borderRadius: radius.sm, color: colors.text,
    paddingVertical: space[2], paddingHorizontal: space[3], fontSize: fs.sm, minHeight: 48, textAlignVertical: 'top',
  },
  confirm: { marginTop: space[2], padding: space[3], borderRadius: radius.md, backgroundColor: colors.surface },
})
