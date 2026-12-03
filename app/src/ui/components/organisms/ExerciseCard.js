import { useState } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Icon from '@/ui/components/atoms/Icon'
import IconButton from '@/ui/components/atoms/IconButton'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { MODES, REST_OPTIONS, clock } from 'shared/domain/session'
import { colors, fs, fw, radius, space } from '@/ui/theme'
import { MODE_LABEL, setLabel } from '@/ui/format'

// Column header per set field; weighted bodyweight says "+kg" so added load is never read as total load.
const COL = { externalLoadKg: 'Kg', assistanceKg: 'Assist kg', reps: 'Reps', rpe: 'RPE', durationSec: 'Sec', distanceM: 'Metres' }
const MODE_ORDER = Object.keys(MODE_LABEL)
const REST_CYCLE = [...REST_OPTIONS, 0]
const show = v => (v == null ? '' : String(v))

// One exercise of the active workout: header + set table (SET · PREVIOUS · <mode columns> · ✓). Brief §6.4.
// Section with a hairline under it, not a boxed card.
// - ✓ completes a set only when its values are valid (errors come back via `errors`); tap again to undo.
// - Tap PREVIOUS to copy last session's set into the row (never completes it). Tap the set number for a note.
// Props: exercise, index, focus, errors ({ [setId]: { field: msg } }), first, last,
// onUpdate(next), onToggleSet(si), onAddSet(), onRemoveSet(si), onCopyPrevious(si), onMove(delta), onRemove()
export default function ExerciseCard({ exercise, index, focus = false, errors = {}, first, last, onUpdate, onToggleSet, onAddSet, onRemoveSet, onCopyPrevious, onMove, onRemove }) {
  const [collapsed, setCollapsed] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [openNote, setOpenNote] = useState(null)
  const [confirmRemove, setConfirmRemove] = useState(false)

  const { sets, mode } = exercise
  const fields = MODES[mode]
  const doneCount = sets.filter(x => x.completed).length
  const done = sets.length > 0 && doneCount === sets.length
  const showBody = focus || !collapsed

  const editSet = (si, patch) => onUpdate({ ...exercise, sets: sets.map((x, i) => (i === si ? { ...x, ...patch } : x)) })
  // Mode only changes before anything is logged: it would change what logged numbers mean.
  const cycleMode = () => !doneCount && onUpdate({ ...exercise, mode: MODE_ORDER[(MODE_ORDER.indexOf(mode) + 1) % MODE_ORDER.length] })
  const cycleRest = () => onUpdate({ ...exercise, restSec: REST_CYCLE[(REST_CYCLE.indexOf(exercise.restSec) + 1) % REST_CYCLE.length] })
  const restText = exercise.restSec ? clock(exercise.restSec * 1000) : 'off'
  const remove = () => (doneCount && !confirmRemove ? setConfirmRemove(true) : onRemove())

  return (
    <View style={[st.section, focus && { borderBottomWidth: 0 }]}>
      <Row gap={3}>
        <View style={[st.index, done && st.indexDone]}>
          {done ? <Icon name="checkmark" size={16} color={colors.accentInk} /> : <Text variant="small" weight="bold">{index + 1}</Text>}
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          {editingName ? (
            <TextInput autoFocus selectTextOnFocus value={exercise.name} onChangeText={name => onUpdate({ ...exercise, name })}
              onBlur={() => setEditingName(false)} onSubmitEditing={() => setEditingName(false)} style={st.nameInput} accessibilityLabel="Exercise name" />
          ) : (
            <Pressable onPress={() => setEditingName(true)} accessibilityRole="button" accessibilityHint="Rename exercise">
              <Text weight="semibold" numberOfLines={1} style={{ fontSize: focus ? fs.xl : fs.lg }}>{exercise.name}</Text>
            </Pressable>
          )}
          <Row gap={2} style={{ marginTop: space[2] }}>
            <Button variant="secondary" size="sm" onPress={cycleMode} disabled={!!doneCount} color={colors.textMuted}
              accessibilityLabel={`Measured as ${MODE_LABEL[mode]}${doneCount ? '' : ', tap to change'}`}>{MODE_LABEL[mode]}</Button>
            <Button variant="secondary" size="sm" onPress={cycleRest} color={colors.textMuted}
              accessibilityLabel={`Rest timer ${restText}, tap to change`}>{`Rest ${restText}`}</Button>
          </Row>
        </View>
        <Text variant="small" weight="semibold" color={done ? colors.text : colors.textDim}>{doneCount}/{sets.length}</Text>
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
            {fields.map(f => (
              <Text key={f} variant="overline" align="center" style={f === 'rpe' ? st.cRpe : st.cFlex} numberOfLines={1}>
                {f === 'externalLoadKg' && mode === 'weighted_bw' ? '+Kg' : COL[f]}
              </Text>
            ))}
            <View style={st.cCheck} />
          </Row>

          {sets.map((set, si) => {
            const prev = setLabel(exercise.previous[si], mode)
            const ro = set.completed
            const err = errors[set.id] ?? {}
            const firstErr = Object.values(err)[0]
            return (
              <View key={set.id}>
                <Row gap={2} style={[st.setRow, ro && st.setDone]}>
                  <Pressable style={st.cNum} onPress={() => setOpenNote(o => (o === si ? null : si))} accessibilityRole="button" accessibilityLabel={`Set ${si + 1} note`}>
                    <Text variant="small" weight="semibold">{si + 1}</Text>
                    {!!set.note && <View style={st.noteDot} />}
                  </Pressable>
                  <Pressable style={st.cPrev} onPress={() => onCopyPrevious(si)} disabled={!prev || ro}
                    accessibilityRole="button" accessibilityLabel={prev ? `Copy previous: ${prev}` : 'No previous set'}>
                    <Text variant="dim" color={prev ? colors.textMuted : colors.textDim} numberOfLines={1}>{prev ?? '—'}</Text>
                  </Pressable>
                  {fields.map(f => (
                    <TextInput
                      key={f}
                      value={show(set[f])}
                      onChangeText={t => editSet(si, { [f]: t })}
                      placeholder={f === 'reps' && set.target ? set.target : f === 'rpe' ? '—' : ''}
                      placeholderTextColor={colors.textDim}
                      keyboardType={f === 'reps' ? 'number-pad' : 'decimal-pad'}
                      editable={!ro}
                      style={[st.input, f === 'rpe' ? st.cRpe : st.cFlex, ro && st.inputDone, err[f] && st.inputErr]}
                      accessibilityLabel={`Set ${si + 1} ${COL[f]}`}
                    />
                  ))}
                  <Pressable style={[st.cCheck, st.check, ro && st.checkOn]} onPress={() => onToggleSet(si)}
                    accessibilityRole="checkbox" accessibilityState={{ checked: ro }} accessibilityLabel={`Complete set ${si + 1}`}>
                    <Icon name="checkmark" size={18} color={ro ? colors.accentInk : colors.textDim} />
                  </Pressable>
                </Row>
                {!!firstErr && <Text variant="dim" color={colors.danger} style={st.errText}>{firstErr}</Text>}

                {openNote === si && (
                  <TextInput multiline value={set.note} onChangeText={note => editSet(si, { note })} placeholder="How did it feel? Any cues?"
                    placeholderTextColor={colors.textDim} style={st.note} accessibilityLabel={`Set ${si + 1} note`} />
                )}
              </View>
            )
          })}

          {confirmRemove ? (
            <Row gap={2} style={st.confirm}>
              <Text variant="small" style={{ flex: 1 }}>Remove with {doneCount} completed set{doneCount === 1 ? '' : 's'}?</Text>
              <Button variant="danger" size="sm" onPress={onRemove}>Remove</Button>
              <Button variant="secondary" size="sm" onPress={() => setConfirmRemove(false)}>Keep</Button>
            </Row>
          ) : (
            <Row gap={2} style={{ marginTop: space[2] }}>
              <Button variant="secondary" size="sm" onPress={onAddSet}>+ Add set</Button>
              {sets.length > 0 && !sets.at(-1).completed && <Button variant="ghost" size="sm" onPress={() => onRemoveSet(sets.length - 1)}>Remove last</Button>}
              <View style={{ flex: 1 }} />
              {!first && <IconButton icon="arrow-up" label="Move exercise up" size={32} onPress={() => onMove(-1)} />}
              {!last && <IconButton icon="arrow-down" label="Move exercise down" size={32} onPress={() => onMove(1)} />}
              <IconButton label="Remove exercise" size={32} onPress={remove}>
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
