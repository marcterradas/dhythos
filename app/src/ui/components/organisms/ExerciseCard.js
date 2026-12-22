import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import HitArea from '@/ui/components/base/HitArea'
import Icon from '@/ui/components/base/Icon'
import IconButton from '@/ui/components/base/IconButton'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { fs, fw, radius, space, touch, makeStyles, useColors, rem } from '@/ui/theme'
import { useExerciseCard } from '@/ui/hooks/useExerciseCard'
import { useT } from '@/ui/i18n'

// One exercise of the active workout: header + set table (SET · <mode columns> · ✓). Brief §6.4.
// The plan is fixed during the workout; only values, notes and warm-up flags change. `locked` = not reachable yet.
export default function ExerciseCard(props) {
  const colors = useColors()
  const st = useSt()
  const { exercise, index, locked = false } = props
  const c = useExerciseCard({ ...props, errors: props.errors ?? {} })
  const t = useT()
  return (
    <View style={[st.exerciseCard, locked && st['exerciseCard--locked']]}>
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
          <Text variant="h3" weight="semibold" numberOfLines={1}>
            {exercise.name}
          </Text>
        </View>
        <Text variant="small" weight="semibold" tone={c.done ? 'default' : 'dim'}>
          {c.count}
        </Text>
        <IconButton
          icon={c.collapsed ? 'chevron-down' : 'chevron-up'}
          tone="dim"
          label={t(c.collapsed ? 'card.expand' : 'card.collapse')}
          size="sm"
          onPress={c.toggleCollapsed}
        />
      </Row>

      {c.showBody && (
        <View style={{ gap: space[1] }}>
          <View style={st.exerciseCard__head}>
            <View style={st.exerciseCard__colNum}>
              <Text variant="overline">{t('card.set')}</Text>
            </View>
            {c.columns.map(col => (
              <View key={col.key} style={st.exerciseCard__colValue}>
                <Text variant="overline" align="center" numberOfLines={1}>
                  {col.label}
                </Text>
              </View>
            ))}
            {c.showTime && (
              <View style={st.exerciseCard__colTime}>
                <Text variant="overline" align="center" numberOfLines={1}>
                  {t('col.time')}
                </Text>
              </View>
            )}
            <View style={st.exerciseCard__colCheck} />
          </View>

          {c.rows.map(r => (
            <View key={r.key}>
              {!!r.rest && (
                <View style={st.exerciseCard__rest}>
                  <View style={st.exerciseCard__restLine} />
                  <Icon name="hourglass-outline" size="xs" tone="dim" />
                  <Text variant="dim">{r.rest}</Text>
                  <View style={st.exerciseCard__restLine} />
                </View>
              )}
              <View
                style={[
                  st.exerciseCard__set,
                  r.done && st['exerciseCard__set--done'],
                  r.current && st['exerciseCard__set--current'],
                ]}
              >
                <Pressable
                  style={st.exerciseCard__colNum}
                  onPress={r.toggleNote}
                  accessibilityRole="button"
                  accessibilityLabel={t('card.setNote', { n: r.n })}
                >
                  <HitArea x={space[2]} />
                  <Text variant="small" weight={r.current ? 'bold' : 'semibold'} tone={r.warmup ? 'muted' : 'default'}>
                    {r.n}
                  </Text>
                  {r.hasNote && <View style={st.exerciseCard__noteDot} />}
                </Pressable>
                {r.inputs.map(i => (
                  <TextInput
                    key={i.key}
                    value={i.value}
                    onChangeText={i.onChange}
                    placeholder={i.placeholder}
                    placeholderTextColor={colors.textDim}
                    keyboardType={i.keyboard}
                    editable={r.editable}
                    style={[
                      st.exerciseCard__input,
                      st.exerciseCard__colValue,
                      r.done && st['exerciseCard__input--done'],
                      i.error && st['exerciseCard__input--error'],
                    ]}
                    accessibilityLabel={i.a11y}
                  />
                ))}
                {c.showTime && (
                  <View style={st.exerciseCard__colTime}>
                    <Text variant="small" tone={r.done ? 'muted' : 'dim'} align="center" numberOfLines={1}>
                      {r.time}
                    </Text>
                  </View>
                )}
                {r.logged ? (
                  <View style={[st.exerciseCard__colCheck, st.exerciseCard__action]}>
                    {r.editing ? (
                      <IconButton icon="checkmark" variant="filled" size="sm" label={r.saveA11y} onPress={r.save} />
                    ) : (
                      <IconButton icon="create-outline" tone="dim" size="sm" label={r.editA11y} onPress={r.edit} />
                    )}
                  </View>
                ) : (
                  <Pressable
                    style={[
                      st.exerciseCard__colCheck,
                      st.exerciseCard__check,
                      r.done && st['exerciseCard__check--done'],
                    ]}
                    onPress={r.toggle}
                    disabled={locked || !r.toggle}
                    accessibilityRole="checkbox"
                    aria-checked={r.done}
                    aria-disabled={locked || !r.toggle}
                    accessibilityLabel={t('card.completeSet', { n: r.n })}
                  >
                    <Icon name="checkmark" size="md" tone={r.done ? 'inverse' : 'dim'} />
                  </Pressable>
                )}
              </View>
              {r.editing && (
                <View style={st.exerciseCard__setActions}>
                  <Button variant="ghost" size="sm" onPress={r.cancel}>
                    {t('common.cancel')}
                  </Button>
                  <Button variant="danger" size="sm" onPress={r.remove}>
                    {t('session.deleteSet')}
                  </Button>
                </View>
              )}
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
    'exerciseCard--locked': { opacity: 0.5 },
    exerciseCard__info: { flex: 1, minWidth: 0 },
    exerciseCard__index: {
      width: rem(1.75),
      height: rem(1.75),
      borderRadius: rem(0.875),
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    'exerciseCard__index--done': { backgroundColor: colors.accent },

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
    'exerciseCard__set--current': { borderWidth: 1, borderColor: colors.accent },
    exerciseCard__colNum: { width: rem(1.75), alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
    exerciseCard__colValue: { flex: 1, minWidth: 0 },
    exerciseCard__colCheck: { width: touch },
    exerciseCard__colTime: { width: rem(4) },
    exerciseCard__action: { alignItems: 'center' },
    exerciseCard__setActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: space[2], marginTop: space[1] },
    exerciseCard__rest: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      paddingHorizontal: space[2],
      paddingVertical: rem(0.125),
    },
    exerciseCard__restLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.border },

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
      height: touch,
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
      height: touch,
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
  }),
)
