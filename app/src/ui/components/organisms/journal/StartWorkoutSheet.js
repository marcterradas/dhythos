import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Icon from '@/ui/components/atoms/Icon'
import Row from '@/ui/components/atoms/Row'
import SportIcon from '@/ui/components/atoms/SportIcon'
import Text from '@/ui/components/atoms/Text'
import Sheet from '@/ui/components/molecules/Sheet'
import { clock, elapsedMs, progress } from 'shared/domain/session'
import { parseYmd } from 'shared/domain/dates'
import { colors, radius, space } from '@/ui/theme'

const fmtDate = d => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(parseYmd(d))

// Start Workout choice (brief §6.2): Scheduled / Empty / Routine / Repeat.
// With a workout already running it only offers Resume or Discard (confirmed): never a silent overwrite.
// Props: visible, onClose, today (plan day | null), saved, recent (entries with exercises), active (session | null),
// onStart(from), onResume(), onDiscard()
export default function StartWorkoutSheet({ visible, onClose, today, saved, recent, active, onStart, onResume, onDiscard }) {
  const [confirm, setConfirm] = useState(false)

  if (active) {
    const p = progress(active)
    return (
      <Sheet visible={visible} onClose={onClose} overline="In progress" title={active.title}>
        <Text variant="muted">{p.done}/{p.total} sets · {clock(elapsedMs(active, Date.now()))} elapsed</Text>
        {confirm ? (
          <View style={st.confirm}>
            <Text weight="semibold">Discard this workout?</Text>
            <Text variant="muted">{p.done ? `${p.done} completed set${p.done === 1 ? '' : 's'} will be lost.` : 'Nothing logged yet.'} This can't be undone.</Text>
            <Row>
              <Button variant="danger" style={{ flex: 1 }} onPress={() => { setConfirm(false); onDiscard() }}>Discard</Button>
              <Button variant="secondary" style={{ flex: 1 }} onPress={() => setConfirm(false)}>Keep</Button>
            </Row>
          </View>
        ) : (
          <Row>
            <Button style={{ flex: 1 }} onPress={onResume}>Resume</Button>
            <Button variant="secondary" style={{ flex: 1 }} onPress={() => setConfirm(true)}>Discard…</Button>
          </Row>
        )}
      </Sheet>
    )
  }

  return (
    <Sheet visible={visible} onClose={onClose} overline="Journal" title="Start workout">
      <Group title="Scheduled today">
        {today
          ? <Option sport={today.sport} title={today.title} sub={`${today.exercises.length} exercises · ${today.durationMin} min`} onPress={() => onStart({ kind: 'plan', day: today.day })} />
          : <Text variant="muted" style={st.pad}>Rest day: nothing scheduled.</Text>}
      </Group>

      <Group>
        <Option icon="add" title="Empty workout" sub="Add exercises as you go" onPress={() => onStart({ kind: 'empty' })} />
      </Group>

      {saved.length > 0 && (
        <Group title="Routines">
          {saved.map(w => (
            <Option key={w.id} sport={w.sport} title={w.title} sub={`${w.exercises.length} exercises${w.durationMin ? ` · ${w.durationMin} min` : ''}`} onPress={() => onStart({ kind: 'saved', id: w.id })} />
          ))}
        </Group>
      )}

      {recent.length > 0 && (
        <Group title="Repeat a past workout">
          {recent.map(e => (
            <Option key={e.id} sport={e.sport} title={e.title} sub={`${fmtDate(e.date)} · ${e.exercises.length} exercises`} onPress={() => onStart({ kind: 'repeat', id: e.id })} />
          ))}
        </Group>
      )}
    </Sheet>
  )
}

function Group({ title, children }) {
  return (
    <View style={st.group}>
      {!!title && <Text variant="overline">{title}</Text>}
      {children}
    </View>
  )
}

function Option({ sport, icon, title, sub, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Start ${title}`} style={({ pressed }) => [st.option, pressed && { opacity: 0.7 }]}>
      {sport ? <SportIcon sport={sport} size="sm" /> : <View style={st.glyph}><Icon name={icon} size={16} color={colors.textMuted} /></View>}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text weight="semibold" numberOfLines={1}>{title}</Text>
        <Text variant="dim" numberOfLines={1}>{sub}</Text>
      </View>
      <Icon name="chevron-forward" size={16} color={colors.textDim} />
    </Pressable>
  )
}

const st = StyleSheet.create({
  group: { gap: space[1], paddingTop: space[2] },
  option: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 56, paddingVertical: space[2] },
  glyph: { width: 28, height: 28, borderRadius: radius.md, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' },
  pad: { paddingVertical: space[2] },
  confirm: { gap: space[2], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
})
