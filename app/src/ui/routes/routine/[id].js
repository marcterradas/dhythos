import { StyleSheet, TextInput, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import {
  Button,
  Chip,
  EmptyState,
  ExercisePicker,
  IconButton,
  Input,
  Loading,
  Row,
  Screen,
  Text,
  Toast,
} from '@/ui/components'
import { useRoutineEditor } from '@/ui/hooks/useRoutineEditor'
import { useT } from '@/ui/i18n'
import { fs, fw, radius, space, makeStyles, useColors, rem } from '@/ui/theme'

// Routine editor (brief §6.9). `/routine/new` creates; `/routine/<id>` edits. Template only: history never changes.
export default function RoutineScreen() {
  const colors = useColors()
  const st = useSt()
  const { id } = useLocalSearchParams()
  const r = useRoutineEditor(String(id))
  const t = useT()

  if (r.loading)
    return (
      <Screen>
        <Loading error={r.error} onRetry={r.retry} />
      </Screen>
    )
  if (r.missing) {
    return (
      <Screen>
        <EmptyState icon="search-outline" title={t('routine.notFound')} description={t('routine.notFoundText')}>
          <Button href="/journal?saved=routines">{t('routine.goRoutines')}</Button>
        </EmptyState>
      </Screen>
    )
  }

  return (
    <View style={st.routine}>
      <Screen style={st.routine__body}>
        <Row gap={2}>
          <IconButton icon="back" label={t('common.cancel')} onPress={r.cancel} />
          <Text variant="h2" fill>
            {r.title}
          </Text>
          <Button size="sm" onPress={r.save} disabled={r.saving}>
            {t('common.save')}
          </Button>
        </Row>

        {!!r.fromLabel && <Text variant="dim">{r.fromLabel}</Text>}
        <Input
          label={t('picker.name')}
          error={r.errors.title}
          placeholder={t('routine.namePlaceholder')}
          {...r.field('title')}
        />
        <View style={st.routine__group}>
          <Text variant="label">{t('entry.sport')}</Text>
          <Row wrap gap={2}>
            {r.sports.map(s => (
              <Chip key={s.id} size="sm" active={s.active} onPress={s.onPress}>
                {s.label}
              </Chip>
            ))}
          </Row>
        </View>
        <Input
          label={t('entry.duration')}
          keyboardType="number-pad"
          error={r.errors.durationMin}
          {...r.field('durationMin')}
        />
        <Input label={t('routine.notes')} multiline placeholder={t('routine.notesPlaceholder')} {...r.field('notes')} />

        <View style={st.routine__group}>
          <Text variant="label">{t('routine.exercises')}</Text>
          {r.noExercises && <Text variant="muted">{r.errors.exercises ?? t('routine.noExercises')}</Text>}
          {r.lines.map(l => (
            <View key={l.key} style={st.routine__exercise}>
              <Row gap={2}>
                <Text weight="semibold" fill numberOfLines={1}>
                  {l.name}
                </Text>
                {!!l.up && <IconButton icon="arrow-up" label={t('routine.moveUp', { name: l.name })} onPress={l.up} />}
                {!!l.down && (
                  <IconButton icon="arrow-down" label={t('routine.moveDown', { name: l.name })} onPress={l.down} />
                )}
                <IconButton icon="close" label={t('routine.removeX', { name: l.name })} onPress={l.remove} />
              </Row>
              <Row gap={2} wrap>
                <Row gap={1}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onPress={l.less}
                    accessibilityLabel={t('routine.fewer', { name: l.name })}
                  >
                    −
                  </Button>
                  <View style={st.routine__sets}>
                    <Text weight="semibold" align="center">
                      {l.sets}
                    </Text>
                  </View>
                  <Button
                    variant="secondary"
                    size="sm"
                    onPress={l.more}
                    accessibilityLabel={t('routine.more', { name: l.name })}
                  >
                    +
                  </Button>
                </Row>
                <TextInput
                  value={l.reps}
                  onChangeText={l.setReps}
                  placeholder={t('routine.targetPlaceholder')}
                  placeholderTextColor={colors.textDim}
                  style={st.routine__reps}
                  accessibilityLabel={t('routine.targetA11y', { name: l.name })}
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
            {t('workout.addExercises')}
          </Button>
        </View>

        {!r.isNew && !r.confirmDelete && (
          <Button variant="ghost" onPress={r.askDelete}>
            {t('routine.delete')}
          </Button>
        )}
        {r.confirmDelete && (
          <View style={st.routine__confirm}>
            <Text weight="semibold">{t('routine.deleteQ')}</Text>
            <Text variant="muted">{t('routine.deleteText')}</Text>
            <Row>
              <Button variant="danger" fill onPress={r.remove}>
                {t('common.delete')}
              </Button>
              <Button variant="secondary" fill onPress={r.keep}>
                {t('common.keep')}
              </Button>
            </Row>
          </View>
        )}
      </Screen>
      <ExercisePicker {...r.picker} />
      <Toast message={r.saveError} />
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    routine: { flex: 1, backgroundColor: colors.bg },
    routine__body: { gap: space[4], paddingBottom: space[10] },
    routine__group: { gap: space[2] },
    routine__exercise: {
      gap: space[2],
      paddingVertical: space[3],
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.borderStrong,
    },
    routine__sets: { minWidth: rem(3.5) },
    routine__reps: {
      flex: 1,
      minWidth: rem(7.5),
      height: rem(2.25),
      backgroundColor: colors.surface2,
      color: colors.text,
      borderRadius: radius.sm,
      paddingHorizontal: space[3],
      fontSize: fs.sm,
      fontWeight: fw.semibold,
    },
    routine__confirm: { gap: space[2], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
  }),
)
