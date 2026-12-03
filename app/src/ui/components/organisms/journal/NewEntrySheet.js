import { Pressable, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Chip from '@/ui/components/atoms/Chip'
import Input from '@/ui/components/atoms/Input'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import Sheet from '@/ui/components/molecules/Sheet'
import { useNewEntry } from '@/ui/hooks/useNewEntry'
import { colors, radius, space } from '@/ui/theme'

// Bottom sheet with the new-entry form. Mount it with a fresh `key` per opening to reset the form.
// Props: visible, date, onClose, onSave(form) → Promise<{ errors? }>
export default function NewEntrySheet({ visible, date, onClose, onSave }) {
  const f = useNewEntry(date, onSave)
  return (
    <Sheet visible={visible} onClose={onClose} overline="Journal" title="New entry">
      <Input label="Date" error={f.dateError} placeholder="YYYY-MM-DD" {...f.field('date')} />

      <Field label="Sport">
        <View style={st.chips}>
          {f.sports.map(s => (
            <Chip key={s.id} size="sm" active={s.active} onPress={s.onPress}>
              {s.label}
            </Chip>
          ))}
        </View>
      </Field>

      <Input label="Title" error={f.titleError} placeholder="Push day — felt strong" {...f.field('title')} />

      <Row gap={3} align="flex-start">
        <View style={st.col}>
          <Input label="Duration (min)" keyboardType="numeric" {...f.field('durationMin')} />
        </View>
        {f.showDistance && (
          <View style={st.col}>
            <Input label="Distance (km)" keyboardType="decimal-pad" {...f.field('distanceKm')} />
          </View>
        )}
        {f.showVolume && (
          <View style={st.col}>
            <Input label="Volume (kg)" keyboardType="numeric" {...f.field('volumeKg')} />
          </View>
        )}
      </Row>

      <Field label="Mood">
        <View style={st.chips}>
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
              hitSlop={8}
              style={[st.rpeSeg, r.on && st.rpeOn]}
              accessibilityLabel={`RPE ${r.n}`}
            />
          ))}
        </Row>
      </Field>

      <Input label="Notes" multiline placeholder="How did it go?" {...f.field('notes')} />

      <View style={st.actions}>
        <Button variant="secondary" fill onPress={onClose}>
          Cancel
        </Button>
        <Button fill onPress={f.save} disabled={!f.canSave}>
          Save entry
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

const st = StyleSheet.create({
  col: { flex: 1, minWidth: 0 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  actions: { flexDirection: 'row', alignItems: 'center', gap: space[2], marginTop: space[2] },
  rpeOn: { backgroundColor: colors.accent },
  rpeSeg: { flex: 1, height: 12, borderRadius: radius.pill, backgroundColor: colors.surface2 },
})
