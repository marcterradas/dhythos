import { StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Input from '@/ui/components/base/Input'
import Row from '@/ui/components/base/Row'
import Sheet from '@/ui/components/base/Sheet'
import Text from '@/ui/components/base/Text'
import { useGoalSheet } from '@/ui/hooks/useGoalSheet'
import { useT } from '@/ui/i18n'
import { radius, space, makeStyles } from '@/ui/theme'

// Set / edit a goal's target, or delete it. Mount with a fresh `key` per opening to reset the form.
// Props: goal (stored goal, or { type: 'load', exercise } / {} for a new one), onClose, onSave(form) → Promise<{ errors? }>,
// onDelete(), error (saving failed)
export default function GoalSheet({ goal, onClose, onSave, onDelete, error }) {
  const st = useSt()
  const g = useGoalSheet(goal, { onSave, onDelete })
  const t = useT()
  return (
    <Sheet visible onClose={onClose} overline={t('nav.journal')} title={g.title} error={error}>
      <Text variant="dim">{g.hint}</Text>
      <Input {...g.target} autoFocus />

      <View style={st.goalSheet__actions}>
        <Button variant="secondary" fill onPress={onClose}>
          {t('common.cancel')}
        </Button>
        <Button fill onPress={g.save}>
          {t('common.save')}
        </Button>
      </View>

      {g.editing && !g.confirmDelete && (
        <Row>
          <Button size="sm" variant="secondary" onPress={g.askDelete}>
            {t('goal.delete')}
          </Button>
        </Row>
      )}
      {g.confirmDelete && (
        <View style={st.goalSheet__confirm}>
          <Text weight="semibold">{t('goal.deleteQ')}</Text>
          <Text variant="muted">{t('goal.deleteText')}</Text>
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

const useSt = makeStyles(colors =>
  StyleSheet.create({
    goalSheet__actions: { flexDirection: 'row', alignItems: 'center', gap: space[2], marginTop: space[2] },
    goalSheet__confirm: { gap: space[2], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
  }),
)
