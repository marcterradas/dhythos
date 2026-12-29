import { Pressable, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import Input from '@/ui/components/base/Input'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import Sheet from '@/ui/components/base/Sheet'
import { useNewEntry } from '@/ui/hooks/useNewEntry'
import { useT } from '@/ui/i18n'
import { radius, space, makeStyles, rem } from '@/ui/theme'

// Bottom sheet with the new-entry form. Mount it with a fresh `key` per opening to reset the form.
// Props: visible, date, onClose, onSave(form) → Promise<{ errors? }>, error (saving failed)
export default function NewEntrySheet({ visible, date, onClose, onSave, error }) {
  const st = useSt()
  const f = useNewEntry(date, onSave)
  const t = useT()
  return (
    <Sheet visible={visible} onClose={onClose} overline={t('nav.journal')} title={t('entry.title')} error={error}>
      <Input
        label={t('entry.date')}
        error={f.dateError}
        placeholder={t('entry.datePlaceholder')}
        {...f.field('date')}
      />

      <Field label={t('entry.sport')}>
        <View style={st.newEntrySheet__chips}>
          {f.sports.map(s => (
            <Chip key={s.id} size="sm" active={s.active} onPress={s.onPress}>
              {s.label}
            </Chip>
          ))}
        </View>
      </Field>

      <Input
        label={t('entry.titleLabel')}
        error={f.titleError}
        placeholder={t('entry.titlePlaceholder')}
        {...f.field('title')}
      />

      <Row gap={3} align="flex-start">
        <View style={st.newEntrySheet__field}>
          <Input label={t('entry.duration')} keyboardType="numeric" {...f.field('durationMin')} />
        </View>
        {f.showDistance && (
          <View style={st.newEntrySheet__field}>
            <Input label={t('entry.distance')} keyboardType="decimal-pad" {...f.field('distanceKm')} />
          </View>
        )}
        {f.showVolume && (
          <View style={st.newEntrySheet__field}>
            <Input label={t('entry.volume')} keyboardType="numeric" {...f.field('volumeKg')} />
          </View>
        )}
      </Row>

      <Field label={t('entry.mood')}>
        <View style={st.newEntrySheet__chips}>
          {f.moods.map(m => (
            <Chip key={m.id} size="sm" active={m.active} onPress={m.onPress}>
              {m.label}
            </Chip>
          ))}
        </View>
      </Field>

      <Field label={f.rpeLabel}>
        <Row gap={1}>
          {f.rpe.map(r => (
            <Pressable
              key={r.n}
              onPress={r.onPress}
              hitSlop={rem(0.5)}
              style={[st.newEntrySheet__rpeSegment, r.on && st['newEntrySheet__rpeSegment--on']]}
              accessibilityLabel={t('entry.rpeN', { n: r.n })}
            />
          ))}
        </Row>
      </Field>

      <Input label={t('entry.notes')} multiline placeholder={t('entry.notesPlaceholder')} {...f.field('notes')} />

      <View style={st.newEntrySheet__actions}>
        <Button variant="secondary" fill onPress={onClose}>
          {t('common.cancel')}
        </Button>
        <Button fill onPress={f.save} disabled={!f.canSave}>
          {t('entry.save')}
        </Button>
      </View>
    </Sheet>
  )
}

// Label + control group (chips, RPE). Text fields use the Input atom, so the label matches its style.
function Field({ label, children }) {
  return (
    <View style={{ gap: space[1] }}>
      <Text variant="label">{label}</Text>
      {children}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    newEntrySheet__field: { flex: 1, minWidth: 0 },
    newEntrySheet__chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
    newEntrySheet__actions: { flexDirection: 'row', alignItems: 'center', gap: space[2], marginTop: space[2] },
    'newEntrySheet__rpeSegment--on': { backgroundColor: colors.accent },
    newEntrySheet__rpeSegment: {
      flex: 1,
      height: rem(0.75),
      borderRadius: radius.pill,
      backgroundColor: colors.surface2,
    },
  }),
)
