import { Image, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import Icon from '@/ui/components/base/Icon'
import IconButton from '@/ui/components/base/IconButton'
import Input from '@/ui/components/base/Input'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import EmptyState from '@/ui/components/base/EmptyState'
import Sheet from '@/ui/components/base/Sheet'
import ExerciseModal from '@/ui/components/organisms/ExerciseModal'
import { PICKER_TABS, useExercisePicker } from '@/ui/hooks/useExercisePicker'
import { useT } from '@/ui/i18n'
import { SPORT_TYPES } from 'shared/domain/catalog'
import { fs, radius, space, makeStyles, useColors, rem } from '@/ui/theme'

// Exercise library picker (brief §6.6): search, All/Recent/Favorites/Custom, filters, multi-select, create/edit custom.
// Props: visible, onClose, exercises, recent (names from history), single (pick one, to replace), onAdd(exercises),
// onCreate(form) → Promise<Exercise>, onEdit(form) (optional), onToggleFavorite(id)
export default function ExercisePicker({ visible, onClose, onToggleFavorite, ...props }) {
  const colors = useColors()
  const st = useSt()
  const p = useExercisePicker(props)
  const t = useT()

  if (p.form) {
    return (
      <Sheet
        visible={visible}
        onClose={p.cancelCreate}
        overline={t('picker.library')}
        title={p.formTitle}
        footer={
          <Row>
            <Button variant="secondary" fill onPress={p.cancelCreate}>
              {t('common.cancel')}
            </Button>
            <Button fill onPress={p.create}>
              {p.submitLabel}
            </Button>
          </Row>
        }
      >
        <Input
          label={t('picker.name')}
          value={p.form.name}
          error={p.nameError}
          onChangeText={v => p.setField('name', v)}
          autoFocus
        />
        {!!p.duplicate && (
          <Text variant="small" tone="muted">
            {t('picker.duplicate', { name: p.duplicate.name })}
          </Text>
        )}
        <Text variant="label">{t('picker.measuredAs')}</Text>
        <Row wrap gap={2}>
          {p.modeOptions.map(([m, label]) => (
            <Chip key={m} size="sm" active={p.form.mode === m} onPress={() => p.setField('mode', m)}>
              {label}
            </Chip>
          ))}
        </Row>
        <Text variant="label">{t('entry.sport')}</Text>
        <Row wrap gap={2}>
          {SPORT_TYPES.map(s => (
            <Chip key={s.id} size="sm" active={p.form.sport === s.id} onPress={() => p.setField('sport', s.id)}>
              {t(`sport.${s.id}`)}
            </Chip>
          ))}
        </Row>
        <Input label={t('picker.muscleOpt')} value={p.form.muscle} onChangeText={v => p.setField('muscle', v)} />
        <Input
          label={t('picker.equipmentOpt')}
          value={p.form.equipment}
          onChangeText={v => p.setField('equipment', v)}
        />
      </Sheet>
    )
  }

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      overline={t('picker.library')}
      title={p.title}
      footer={
        <Button disabled={!p.canAdd} onPress={p.add}>
          {p.addLabel}
        </Button>
      }
    >
      <View style={st.exercisePicker__search}>
        <Icon name="search-outline" size="md" tone="dim" />
        <TextInput
          value={p.query}
          onChangeText={p.setQuery}
          placeholder={t('picker.search')}
          placeholderTextColor={colors.textDim}
          style={st.exercisePicker__input}
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel={t('picker.search')}
        />
        {!!p.query && <IconButton icon="close" label={t('picker.clear')} size="sm" onPress={() => p.setQuery('')} />}
      </View>

      <Row justify="space-between">
        <Row gap={1}>
          {PICKER_TABS.map(id => (
            <Chip key={id} size="sm" active={p.tab === id} onPress={() => p.setTab(id)}>
              {t(`picker.tab.${id}`)}
            </Chip>
          ))}
        </Row>
        <Button variant="secondary" size="sm" onPress={p.toggleFilters}>
          {p.filterLabel}
        </Button>
      </Row>

      {p.showFilters &&
        p.filterGroups.map(g => (
          <View key={g.key} style={{ gap: space[1] }}>
            <Text variant="overline">{g.label}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space[2] }}>
              {g.options.map(o => (
                <Chip key={o.value} size="sm" active={o.active} onPress={() => p.pickFilter(g.key, o.value)}>
                  {o.text}
                </Chip>
              ))}
            </ScrollView>
          </View>
        ))}

      {p.rows.map(r => (
        <Pressable
          key={r.id}
          onPress={() => p.toggle(r.id)}
          style={[st.exercisePicker__item, r.selected && st['exercisePicker__item--selected']]}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: r.selected }}
          accessibilityLabel={`${r.name}, ${r.sub}`}
        >
          {r.image ? (
            <Image source={r.image} style={st.exercisePicker__thumb} />
          ) : (
            <View style={st.exercisePicker__thumb}>
              <Text weight="bold" tone="muted">
                {r.name.slice(0, 1)}
              </Text>
            </View>
          )}
          <View style={st.exercisePicker__info}>
            <Text weight="semibold" numberOfLines={1}>
              {r.name}
            </Text>
            <Text variant="dim" numberOfLines={1}>
              {r.sub}
            </Text>
          </View>
          <IconButton
            icon={r.favorite ? 'star' : 'star-outline'}
            tone={r.favorite ? 'default' : 'dim'}
            label={t(r.favorite ? 'picker.favRemove' : 'picker.favAdd', { name: r.name })}
            size="sm"
            onPress={() => onToggleFavorite(r.id)}
          />
          {r.editable && (
            <IconButton
              icon="create-outline"
              tone="dim"
              label={t('picker.edit', { name: r.name })}
              size="sm"
              onPress={() => p.startEdit(r.id)}
            />
          )}
          <IconButton
            icon="information-circle-outline"
            tone="dim"
            label={t('picker.about', { name: r.name })}
            size="sm"
            onPress={() => p.openInfo(r.id)}
          />
          <View style={[st.exercisePicker__check, r.selected && st['exercisePicker__check--selected']]}>
            {r.selected && <Icon name="checkmark" size="xs" tone="inverse" />}
          </View>
        </Pressable>
      ))}

      {p.empty && (
        <EmptyState icon="search-outline" title={t('picker.emptyTitle')} description={t('picker.emptyText')} />
      )}

      <View style={st.exercisePicker__create}>
        <Button variant="secondary" size="sm" onPress={p.startCreate}>
          {p.createLabel}
        </Button>
      </View>

      <ExerciseModal exercise={p.info} onClose={p.closeInfo} />
    </Sheet>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    exercisePicker__info: { flex: 1, minWidth: 0 },
    exercisePicker__search: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      backgroundColor: colors.surface2,
      borderRadius: radius.md,
      paddingHorizontal: space[3],
      minHeight: rem(2.75),
    },
    exercisePicker__input: { flex: 1, color: colors.text, fontSize: fs.md, paddingVertical: space[2] },
    exercisePicker__item: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[2],
      paddingVertical: space[2],
      paddingHorizontal: space[2],
      borderRadius: radius.md,
      minHeight: rem(3.5),
    },
    'exercisePicker__item--selected': { backgroundColor: colors.surface },
    exercisePicker__thumb: {
      width: rem(2.5),
      height: rem(2.5),
      borderRadius: radius.sm,
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    exercisePicker__check: {
      width: rem(1.375),
      height: rem(1.375),
      borderRadius: radius.sm,
      borderWidth: 1.5,
      borderColor: colors.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
    },
    'exercisePicker__check--selected': { backgroundColor: colors.accent, borderColor: colors.accent },
    exercisePicker__create: { alignSelf: 'center', marginVertical: space[4] },
  }),
)
