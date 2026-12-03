import { StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import Input from '@/ui/components/base/Input'
import Row from '@/ui/components/base/Row'
import Sheet from '@/ui/components/base/Sheet'
import Text from '@/ui/components/base/Text'
import { useGoalSheet } from '@/ui/hooks/useGoalSheet'
import { useT } from '@/ui/i18n'
import { radius, space, makeStyles } from '@/ui/theme'

// Create / edit a goal. Mount with a fresh `key` per opening to reset the form.
// Props: goal ({} = new), onClose, onSave(form) → Promise<{ errors? }>, onStatus(status), onDelete()
export default function GoalSheet({ goal, onClose, onSave, onStatus, onDelete }) {
  const st = useSt()
  const g = useGoalSheet(goal, { onSave, onStatus, onDelete })
  const t = useT()
  return (
    <Sheet visible onClose={onClose} overline={t('progress.goals')} title={g.title}>
      <Field label={t('goal.typeLabel')}>
        <Chips items={g.types} />
        <Text variant="dim">{g.typeHint}</Text>
      </Field>

      {g.showLabel && <Input label={t('goal.label')} placeholder={t('goal.labelPlaceholder')} {...g.field('label')} />}
      {g.showExercise && (
        <Input label={t('goal.exercise')} placeholder={t('goal.exercisePlaceholder')} {...g.field('exercise')} />
      )}
      {g.showSport && (
        <Field label={t('entry.sport')}>
          <Chips items={g.sports} />
        </Field>
      )}
      {g.showDistance && (
        <Field label={t('goal.distance')}>
          <Chips items={g.distances} />
        </Field>
      )}
      {g.showTarget && (
        <Input
          label={g.targetLabel}
          placeholder={g.targetPlaceholder}
          keyboardType={g.targetKeyboard}
          {...g.field('target')}
        />
      )}
      <Input label={t('goal.dueDate')} placeholder={t('entry.datePlaceholder')} {...g.field('dueDate')} />

      <View style={st.actions}>
        <Button variant="secondary" fill onPress={onClose}>
          {g.cancelLabel}
        </Button>
        <Button fill onPress={g.save}>
          {g.saveLabel}
        </Button>
      </View>

      {g.editing && (
        <Row gap={2} wrap>
          {g.statusActions.map(a => (
            <Button key={a.id} size="sm" variant="secondary" onPress={a.onPress}>
              {a.label}
            </Button>
          ))}
          {!g.confirmDelete && (
            <Button size="sm" variant="secondary" onPress={g.askDelete}>
              {g.deleteLabel}
            </Button>
          )}
        </Row>
      )}
      {g.confirmDelete && (
        <View style={st.confirm}>
          <Text weight="semibold">{g.deleteQ}</Text>
          <Text variant="muted">{g.deleteText}</Text>
          <Row>
            <Button variant="danger" fill onPress={g.onDelete}>
              {t('common.delete')}
            </Button>
            <Button variant="secondary" fill onPress={g.cancelDelete}>
              {t('common.keep')}
            </Button>
          </Row>
        </View>
      )}
    </Sheet>
  )
}

function Field({ label, children }) {
  return (
    <View style={{ gap: space[1] }}>
      <Text variant="label">{label}</Text>
      {children}
    </View>
  )
}

function Chips({ items }) {
  const st = useSt()
  return (
    <View style={st.chips}>
      {items.map(i => (
        <Chip key={i.id} size="sm" active={i.active} onPress={i.onPress}>
          {i.label}
        </Chip>
      ))}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
    actions: { flexDirection: 'row', alignItems: 'center', gap: space[2], marginTop: space[2] },
    confirm: { gap: space[2], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
  }),
)
