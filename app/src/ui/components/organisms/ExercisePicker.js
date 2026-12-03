import { Image, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Chip from '@/ui/components/atoms/Chip'
import Icon from '@/ui/components/atoms/Icon'
import IconButton from '@/ui/components/atoms/IconButton'
import Input from '@/ui/components/atoms/Input'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import EmptyState from '@/ui/components/molecules/EmptyState'
import Sheet from '@/ui/components/molecules/Sheet'
import ExerciseModal from '@/ui/components/organisms/ExerciseModal'
import { PICKER_TABS, useExercisePicker } from '@/ui/hooks/useExercisePicker'
import { SPORT_TYPES } from 'shared/domain/catalog'
import { colors, fs, radius, space } from '@/ui/theme'

// Exercise library picker (brief §6.6): search, All/Recent/Favorites/Custom, filters, multi-select, create custom.
// Props: visible, onClose, exercises, recent (names from history), onAdd(exercises), onCreate(form) → Promise<Exercise>,
// onToggleFavorite(id)
export default function ExercisePicker({ visible, onClose, exercises, recent, onAdd, onCreate, onToggleFavorite }) {
  const p = useExercisePicker({ exercises, recent, onAdd, onCreate })

  if (p.form) {
    return (
      <Sheet
        visible={visible}
        onClose={p.cancelCreate}
        overline="Library"
        title="New exercise"
        footer={
          <Row>
            <Button variant="secondary" fill onPress={p.cancelCreate}>
              Cancel
            </Button>
            <Button fill onPress={p.create}>
              {p.duplicate ? 'Create anyway' : 'Create'}
            </Button>
          </Row>
        }
      >
        <Input
          label="Name"
          value={p.form.name}
          error={p.errors.name}
          onChangeText={t => p.setField('name', t)}
          autoFocus
        />
        {!!p.duplicate && (
          <Text variant="small" tone="muted">
            “{p.duplicate.name}” is already in the library. Use it, or create your own anyway.
          </Text>
        )}
        <Text variant="label">Measured as</Text>
        <Row wrap gap={2}>
          {p.modeOptions.map(([m, label]) => (
            <Chip key={m} size="sm" active={p.form.mode === m} onPress={() => p.setField('mode', m)}>
              {label}
            </Chip>
          ))}
        </Row>
        <Text variant="label">Sport</Text>
        <Row wrap gap={2}>
          {SPORT_TYPES.map(s => (
            <Chip key={s.id} size="sm" active={p.form.sport === s.id} onPress={() => p.setField('sport', s.id)}>
              {s.label}
            </Chip>
          ))}
        </Row>
        <Input label="Muscle (optional)" value={p.form.muscle} onChangeText={t => p.setField('muscle', t)} />
        <Input label="Equipment (optional)" value={p.form.equipment} onChangeText={t => p.setField('equipment', t)} />
      </Sheet>
    )
  }

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      overline="Library"
      title="Add exercises"
      footer={
        <Button disabled={!p.canAdd} onPress={p.add}>
          {p.addLabel}
        </Button>
      }
    >
      <View style={st.search}>
        <Icon name="search-outline" size="md" tone="dim" />
        <TextInput
          value={p.query}
          onChangeText={p.setQuery}
          placeholder="Search exercises"
          placeholderTextColor={colors.textDim}
          style={st.input}
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel="Search exercises"
        />
        {!!p.query && <IconButton icon="close" label="Clear search" size="sm" onPress={() => p.setQuery('')} />}
      </View>

      <Row justify="space-between">
        <Row gap={1}>
          {PICKER_TABS.map(([id, label]) => (
            <Chip key={id} size="sm" active={p.tab === id} onPress={() => p.setTab(id)}>
              {label}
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
          style={[st.row, r.selected && st.rowOn]}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: r.selected }}
          accessibilityLabel={`${r.name}, ${r.sub}`}
        >
          {r.image ? (
            <Image source={r.image} style={st.thumb} />
          ) : (
            <View style={st.thumb}>
              <Text weight="bold" tone="muted">
                {r.name.slice(0, 1)}
              </Text>
            </View>
          )}
          <View style={st.flex}>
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
            label={r.favorite ? `Remove ${r.name} from favorites` : `Add ${r.name} to favorites`}
            size="sm"
            onPress={() => onToggleFavorite(r.id)}
          />
          <IconButton
            icon="information-circle-outline"
            tone="dim"
            label={`About ${r.name}`}
            size="sm"
            onPress={() => p.openInfo(r.id)}
          />
          <View style={[st.check, r.selected && st.checkOn]}>
            {r.selected && <Icon name="checkmark" size="xs" tone="inverse" />}
          </View>
        </Pressable>
      ))}

      {p.empty && (
        <EmptyState
          icon="search-outline"
          title="No exercises found"
          description="Try another word or filter, or create your own."
        />
      )}

      <View style={st.create}>
        <Button variant="secondary" size="sm" onPress={p.startCreate}>
          {p.createLabel}
        </Button>
      </View>

      <ExerciseModal exercise={p.info} onClose={p.closeInfo} />
    </Sheet>
  )
}

const st = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    paddingHorizontal: space[3],
    minHeight: 44,
  },
  input: { flex: 1, color: colors.text, fontSize: fs.md, paddingVertical: space[2] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingVertical: space[2],
    paddingHorizontal: space[2],
    borderRadius: radius.md,
    minHeight: 56,
  },
  rowOn: { backgroundColor: colors.surface },
  thumb: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  create: { alignSelf: 'center', marginVertical: space[4] },
})
