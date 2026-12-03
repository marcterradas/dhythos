import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Icon from '@/ui/components/base/Icon'
import IconButton from '@/ui/components/base/IconButton'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { fs, fw, radius, space, makeStyles, useColors } from '@/ui/theme'
import { useExerciseCard } from '@/ui/hooks/useExerciseCard'
import { useT } from '@/ui/i18n'

// One exercise of the active workout: header + set table (SET · PREVIOUS · <mode columns> · ✓). Brief §6.4.
// Section with a hairline under it, not a boxed card.
// - ✓ completes a set only when its values are valid (errors come back via `errors`); tap again to undo.
// - Tap PREVIOUS to copy last session's set into the row (never completes it). Tap the set number for a note.
// Props: exercise, index, focus, errors ({ [setId]: { field: msg } }), first, last,
// onUpdate(next), onToggleSet(si), onAddSet(), onRemoveSet(si), onCopyPrevious(si), onMove(delta), onRemove(), onReplace()
export default function ExerciseCard(props) {
  const colors = useColors()
  const st = useSt()
  const { exercise, index, focus = false, first, last, onAddSet, onRemoveSet, onMove } = props
  const c = useExerciseCard({ ...props, errors: props.errors ?? {} })
  const t = useT()
  return (
    <View style={[st.section, focus && st.flat]}>
      <Row gap={3}>
        <View style={[st.index, c.done && st.indexDone]}>
          {c.done ? (
            <Icon name="checkmark" size="sm" tone="inverse" />
          ) : (
            <Text variant="small" weight="bold">
              {index + 1}
            </Text>
          )}
        </View>
        <View style={st.grow}>
          {c.editingName ? (
            <TextInput
              autoFocus
              selectTextOnFocus
              value={exercise.name}
              onChangeText={c.rename}
              onBlur={c.endRename}
              onSubmitEditing={c.endRename}
              style={st.nameInput}
              accessibilityLabel={t('card.exerciseName')}
            />
          ) : (
            <Pressable onPress={c.startRename} accessibilityRole="button" accessibilityHint={t('card.rename')}>
              <Text variant={focus ? 'h2' : 'h3'} weight="semibold" numberOfLines={1}>
                {exercise.name}
              </Text>
            </Pressable>
          )}
          <View style={st.toggles}>
            <Button
              variant="secondary"
              size="sm"
              onPress={c.cycleMode}
              disabled={c.modeLocked}
              accessibilityLabel={c.modeA11y}
            >
              {c.modeLabel}
            </Button>
            <Button variant="secondary" size="sm" onPress={c.cycleRest} accessibilityLabel={c.restA11y}>
              {c.restLabel}
            </Button>
            {!!c.loadStep && (
              <>
                <Button variant="secondary" size="sm" onPress={c.lighter} accessibilityLabel={c.lighterA11y}>
                  {`−${c.loadStep}`}
                </Button>
                <Button variant="secondary" size="sm" onPress={c.heavier} accessibilityLabel={c.heavierA11y}>
                  {`+${c.loadStep}`}
                </Button>
              </>
            )}
          </View>
        </View>
        <Text variant="small" weight="semibold" tone={c.done ? 'default' : 'dim'}>
          {c.count}
        </Text>
        {!focus && (
          <IconButton
            icon={c.collapsed ? 'chevron-down' : 'chevron-up'}
            tone="dim"
            label={t(c.collapsed ? 'card.expand' : 'card.collapse')}
            size="sm"
            onPress={c.toggleCollapsed}
          />
        )}
      </Row>

      {c.showBody && (
        <View style={{ gap: space[1] }}>
          <View style={st.headRow}>
            <View style={st.cNum}>
              <Text variant="overline">{t('card.set')}</Text>
            </View>
            <View style={st.cPrev}>
              <Text variant="overline">{t('card.previous')}</Text>
            </View>
            {c.columns.map(col => (
              <View key={col.key} style={col.rpe ? st.cRpe : st.cFlex}>
                <Text variant="overline" align="center" numberOfLines={1}>
                  {col.label}
                </Text>
              </View>
            ))}
            <View style={st.cCheck} />
          </View>

          {c.rows.map(r => (
            <View key={r.key}>
              <View style={[st.setRow, r.done && st.setDone]}>
                <Pressable
                  style={st.cNum}
                  onPress={r.toggleNote}
                  accessibilityRole="button"
                  accessibilityLabel={t('card.setNote', { n: r.n })}
                >
                  <Text variant="small" weight="semibold" tone={r.warmup ? 'muted' : 'default'}>
                    {r.n}
                  </Text>
                  {r.hasNote && <View style={st.noteDot} />}
                </Pressable>
                <Pressable
                  style={st.cPrev}
                  onPress={r.copyPrev}
                  disabled={!r.hasPrev || r.done}
                  accessibilityRole="button"
                  accessibilityLabel={r.prevA11y}
                >
                  <Text variant="dim" tone={r.hasPrev ? 'muted' : 'dim'} numberOfLines={1}>
                    {r.prev}
                  </Text>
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
                <Pressable
                  style={[st.cCheck, st.check, r.done && st.checkOn]}
                  onPress={r.toggle}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: r.done }}
                  accessibilityLabel={t('card.completeSet', { n: r.n })}
                >
                  <Icon name="checkmark" size="md" tone={r.done ? 'inverse' : 'dim'} />
                </Pressable>
              </View>
              {!!r.error && (
                <View style={st.errText}>
                  <Text variant="dim" tone="danger">
                    {r.error}
                  </Text>
                </View>
              )}
              {r.noteOpen && (
                <View style={st.setMenu}>
                  <TextInput
                    multiline
                    value={r.note}
                    onChangeText={r.setNote}
                    placeholder={t('card.notePlaceholder')}
                    placeholderTextColor={colors.textDim}
                    style={st.note}
                    accessibilityLabel={t('card.setNote', { n: r.n })}
                  />
                  <View style={st.setMenuAction}>
                    <Button variant="ghost" size="sm" onPress={r.toggleWarmup}>
                      {r.warmupLabel}
                    </Button>
                  </View>
                </View>
              )}
            </View>
          ))}

          {c.confirming ? (
            <View style={st.confirm}>
              <Text variant="small" fill>
                {c.confirmText}
              </Text>
              <Button variant="danger" size="sm" onPress={c.confirmed}>
                {c.confirmAction}
              </Button>
              <Button variant="secondary" size="sm" onPress={c.keep}>
                {t('common.keep')}
              </Button>
            </View>
          ) : (
            <View style={st.toggles}>
              <Button variant="secondary" size="sm" onPress={onAddSet}>
                {t('card.addSet')}
              </Button>
              {c.canRemoveLast && (
                <Button variant="ghost" size="sm" onPress={() => onRemoveSet(exercise.sets.length - 1)}>
                  {t('card.removeLast')}
                </Button>
              )}
              <View style={st.grow} />
              {!first && <IconButton icon="arrow-up" label={t('card.moveUp')} size="sm" onPress={() => onMove(-1)} />}
              {!last && <IconButton icon="arrow-down" label={t('card.moveDown')} size="sm" onPress={() => onMove(1)} />}
              <IconButton
                icon="swap-horizontal"
                tone="dim"
                label={t('card.replaceExercise')}
                size="sm"
                onPress={c.replace}
              />
              <IconButton
                icon="trash-outline"
                tone="dim"
                label={t('card.removeExercise')}
                size="sm"
                onPress={c.remove}
              />
            </View>
          )}
        </View>
      )}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    flat: { borderBottomWidth: 0 },
    grow: { flex: 1, minWidth: 0 },
    toggles: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2], marginTop: space[2] },
    section: {
      gap: space[3],
      paddingVertical: space[5],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    index: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    indexDone: { backgroundColor: colors.accent },
    nameInput: {
      color: colors.text,
      fontSize: fs.lg,
      fontWeight: fw.semibold,
      paddingVertical: 2,
      borderBottomWidth: 1,
      borderBottomColor: colors.accent,
    },

    headRow: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[2] },
    setRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      paddingVertical: space[1],
      paddingHorizontal: space[2],
      borderRadius: radius.md,
      minHeight: 48,
    },
    setDone: { backgroundColor: colors.surface },
    cNum: { width: 28, alignItems: 'center', justifyContent: 'center' },
    cPrev: { width: 88, justifyContent: 'center' },
    cFlex: { flex: 1, minWidth: 0 },
    cRpe: { width: 48 },
    cCheck: { width: 40 },

    noteDot: {
      position: 'absolute',
      top: 0,
      right: 4,
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.accent,
    },
    input: {
      height: 40,
      borderRadius: radius.sm,
      backgroundColor: colors.surface2,
      color: colors.text,
      textAlign: 'center',
      fontSize: fs.md,
      fontWeight: fw.semibold,
      fontVariant: ['tabular-nums'],
      borderWidth: 1,
      borderColor: 'transparent',
    },
    inputDone: { backgroundColor: 'transparent', color: colors.textMuted },
    inputErr: { borderColor: colors.danger },
    errText: { marginLeft: 28 + space[4], marginTop: 2 },
    check: {
      height: 40,
      borderRadius: radius.sm,
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkOn: { backgroundColor: colors.accent },

    setMenu: { marginTop: space[1], marginLeft: 28 + space[4], gap: space[1] },
    setMenuAction: { alignSelf: 'flex-start' },
    note: {
      backgroundColor: colors.surface,
      borderRadius: radius.sm,
      color: colors.text,
      paddingVertical: space[2],
      paddingHorizontal: space[3],
      fontSize: fs.sm,
      minHeight: 48,
      textAlignVertical: 'top',
    },
    confirm: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      marginTop: space[2],
      padding: space[3],
      borderRadius: radius.md,
      backgroundColor: colors.surface,
    },
  }),
)
