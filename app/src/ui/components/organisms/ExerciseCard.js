import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Icon from '@/ui/components/base/Icon'
import IconButton from '@/ui/components/base/IconButton'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { fs, fw, radius, space, makeStyles, useColors, rem } from '@/ui/theme'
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
    <View style={[st.exerciseCard, focus && st['exerciseCard--focus']]}>
      <Row gap={3}>
        <View style={[st.exerciseCard__index, c.done && st['exerciseCard__index--done']]}>
          {c.done ? (
            <Icon name="checkmark" size="sm" tone="inverse" />
          ) : (
            <Text variant="small" weight="bold">
              {index + 1}
            </Text>
          )}
        </View>
        <View style={st.exerciseCard__info}>
          {c.editingName ? (
            <TextInput
              autoFocus
              selectTextOnFocus
              value={exercise.name}
              onChangeText={c.rename}
              onBlur={c.endRename}
              onSubmitEditing={c.endRename}
              style={st.exerciseCard__nameInput}
              accessibilityLabel={t('card.exerciseName')}
            />
          ) : (
            <Pressable onPress={c.startRename} accessibilityRole="button" accessibilityHint={t('card.rename')}>
              <Text variant={focus ? 'h2' : 'h3'} weight="semibold" numberOfLines={1}>
                {exercise.name}
              </Text>
            </Pressable>
          )}
          <View style={st.exerciseCard__toggles}>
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
          <View style={st.exerciseCard__head}>
            <View style={st.exerciseCard__colNum}>
              <Text variant="overline">{t('card.set')}</Text>
            </View>
            <View style={st.exerciseCard__colPrev}>
              <Text variant="overline">{t('card.previous')}</Text>
            </View>
            {c.columns.map(col => (
              <View key={col.key} style={col.rpe ? st.exerciseCard__colRpe : st.exerciseCard__colValue}>
                <Text variant="overline" align="center" numberOfLines={1}>
                  {col.label}
                </Text>
              </View>
            ))}
            <View style={st.exerciseCard__colCheck} />
          </View>

          {c.rows.map(r => (
            <View key={r.key}>
              <View style={[st.exerciseCard__set, r.done && st['exerciseCard__set--done']]}>
                <Pressable
                  style={st.exerciseCard__colNum}
                  onPress={r.toggleNote}
                  accessibilityRole="button"
                  accessibilityLabel={t('card.setNote', { n: r.n })}
                >
                  <Text variant="small" weight="semibold" tone={r.warmup ? 'muted' : 'default'}>
                    {r.n}
                  </Text>
                  {r.hasNote && <View style={st.exerciseCard__noteDot} />}
                </Pressable>
                <Pressable
                  style={st.exerciseCard__colPrev}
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
                    style={[
                      st.exerciseCard__input,
                      i.rpe ? st.exerciseCard__colRpe : st.exerciseCard__colValue,
                      r.done && st['exerciseCard__input--done'],
                      i.error && st['exerciseCard__input--error'],
                    ]}
                    accessibilityLabel={i.a11y}
                  />
                ))}
                <Pressable
                  style={[st.exerciseCard__colCheck, st.exerciseCard__check, r.done && st['exerciseCard__check--done']]}
                  onPress={r.toggle}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: r.done }}
                  accessibilityLabel={t('card.completeSet', { n: r.n })}
                >
                  <Icon name="checkmark" size="md" tone={r.done ? 'inverse' : 'dim'} />
                </Pressable>
              </View>
              {!!r.error && (
                <View style={st.exerciseCard__error}>
                  <Text variant="dim" tone="danger">
                    {r.error}
                  </Text>
                </View>
              )}
              {r.noteOpen && (
                <View style={st.exerciseCard__setMenu}>
                  <TextInput
                    multiline
                    value={r.note}
                    onChangeText={r.setNote}
                    placeholder={t('card.notePlaceholder')}
                    placeholderTextColor={colors.textDim}
                    style={st.exerciseCard__note}
                    accessibilityLabel={t('card.setNote', { n: r.n })}
                  />
                  <View style={st.exerciseCard__setMenuAction}>
                    <Button variant="ghost" size="sm" onPress={r.toggleWarmup}>
                      {r.warmupLabel}
                    </Button>
                  </View>
                </View>
              )}
            </View>
          ))}

          {c.confirming ? (
            <View style={st.exerciseCard__confirm}>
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
            <View style={st.exerciseCard__actions}>
              <Button variant="secondary" size="sm" onPress={onAddSet}>
                {t('card.addSet')}
              </Button>
              {c.canRemoveLast && (
                <Button variant="ghost" size="sm" onPress={() => onRemoveSet(exercise.sets.length - 1)}>
                  {t('card.removeLast')}
                </Button>
              )}
              <View style={st.exerciseCard__spacer} />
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
    exerciseCard: {
      gap: space[3],
      paddingVertical: space[5],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    'exerciseCard--focus': { borderBottomWidth: 0 },
    exerciseCard__info: { flex: 1, minWidth: 0 },
    exerciseCard__spacer: { flex: 1, minWidth: 0 },
    exerciseCard__toggles: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: space[2],
      marginTop: space[2],
    },
    exerciseCard__actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: space[2],
      marginTop: space[2],
    },
    exerciseCard__index: {
      width: rem(1.75),
      height: rem(1.75),
      borderRadius: rem(0.875),
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    'exerciseCard__index--done': { backgroundColor: colors.accent },
    exerciseCard__nameInput: {
      color: colors.text,
      fontSize: fs.lg,
      fontWeight: fw.semibold,
      paddingVertical: rem(0.125),
      borderBottomWidth: 1,
      borderBottomColor: colors.accent,
    },

    exerciseCard__head: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[2] },
    exerciseCard__set: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      paddingVertical: space[1],
      paddingHorizontal: space[2],
      borderRadius: radius.md,
      minHeight: rem(3),
    },
    'exerciseCard__set--done': { backgroundColor: colors.surface },
    exerciseCard__colNum: { width: rem(1.75), alignItems: 'center', justifyContent: 'center' },
    exerciseCard__colPrev: { width: rem(5.5), justifyContent: 'center' },
    exerciseCard__colValue: { flex: 1, minWidth: 0 },
    exerciseCard__colRpe: { width: rem(3) },
    exerciseCard__colCheck: { width: rem(2.5) },

    exerciseCard__noteDot: {
      position: 'absolute',
      top: 0,
      right: rem(0.25),
      width: rem(0.25),
      height: rem(0.25),
      borderRadius: rem(0.125),
      backgroundColor: colors.accent,
    },
    exerciseCard__input: {
      height: rem(2.5),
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
    'exerciseCard__input--done': { backgroundColor: 'transparent', color: colors.textMuted },
    'exerciseCard__input--error': { borderColor: colors.danger },
    exerciseCard__error: { marginLeft: rem(1.75) + space[4], marginTop: rem(0.125) },
    exerciseCard__check: {
      height: rem(2.5),
      borderRadius: radius.sm,
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    'exerciseCard__check--done': { backgroundColor: colors.accent },

    exerciseCard__setMenu: { marginTop: space[1], marginLeft: rem(1.75) + space[4], gap: space[1] },
    exerciseCard__setMenuAction: { alignSelf: 'flex-start' },
    exerciseCard__note: {
      backgroundColor: colors.surface,
      borderRadius: radius.sm,
      color: colors.text,
      paddingVertical: space[2],
      paddingHorizontal: space[3],
      fontSize: fs.sm,
      minHeight: rem(3),
      textAlignVertical: 'top',
    },
    exerciseCard__confirm: {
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
