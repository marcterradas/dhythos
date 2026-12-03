import { Pressable, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Icon from '@/ui/components/atoms/Icon'
import Row from '@/ui/components/atoms/Row'
import SportIcon from '@/ui/components/atoms/SportIcon'
import Text from '@/ui/components/atoms/Text'
import Sheet from '@/ui/components/molecules/Sheet'
import { useStartWorkout } from '@/ui/hooks/useStartWorkout'
import { colors, radius, space } from '@/ui/theme'

// Start Workout choice (brief §6.2): Scheduled / Empty / Routine / Repeat.
// With a workout already running it only offers Resume or Discard (confirmed): never a silent overwrite.
// Props: visible, onClose, today (routines planned today, not done), routines, recent (entries with exercises), active (session | null),
// onStart(from), onResume(), onDiscard()
export default function StartWorkoutSheet(props) {
  const { visible, onClose, onResume } = props
  const s = useStartWorkout(props)

  if (s.active) {
    return (
      <Sheet visible={visible} onClose={onClose} overline="In progress" title={s.active.title}>
        <Text variant="muted">{s.active.status}</Text>
        {s.confirm ? (
          <View style={st.confirm}>
            <Text weight="semibold">Discard this workout?</Text>
            <Text variant="muted">{s.active.lossText}</Text>
            <Row>
              <Button variant="danger" fill onPress={s.discard}>
                Discard
              </Button>
              <Button variant="secondary" fill onPress={s.keep}>
                Keep
              </Button>
            </Row>
          </View>
        ) : (
          <Row>
            <Button fill onPress={onResume}>
              Resume
            </Button>
            <Button variant="secondary" fill onPress={s.askDiscard}>
              Discard…
            </Button>
          </Row>
        )}
      </Sheet>
    )
  }

  return (
    <Sheet visible={visible} onClose={onClose} overline="Journal" title="Start workout">
      <Group title="Scheduled today">
        {s.today.map(o => (
          <Option key={o.id} {...o} />
        ))}
        {!s.today.length && (
          <View style={st.pad}>
            <Text variant="muted">Nothing left scheduled for today.</Text>
          </View>
        )}
      </Group>

      <Group>
        <Option icon="add" title="Empty workout" sub="Add exercises as you go" onPress={s.startEmpty} />
      </Group>

      {s.routines.length > 0 && (
        <Group title="Routines">
          {s.routines.map(o => (
            <Option key={o.id} {...o} />
          ))}
        </Group>
      )}

      {s.recent.length > 0 && (
        <Group title="Repeat a past workout">
          {s.recent.map(o => (
            <Option key={o.id} {...o} />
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
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Start ${title}`}
      style={({ pressed }) => [st.option, pressed && st.pressed]}
    >
      {sport ? (
        <SportIcon sport={sport} size="sm" />
      ) : (
        <View style={st.glyph}>
          <Icon name={icon} size="sm" tone="muted" />
        </View>
      )}
      <View style={st.grow}>
        <Text weight="semibold" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="dim" numberOfLines={1}>
          {sub}
        </Text>
      </View>
      <Icon name="chevron-forward" size="sm" tone="dim" />
    </Pressable>
  )
}

const st = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  pressed: { opacity: 0.7 },
  group: { gap: space[1], paddingTop: space[2] },
  option: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 56, paddingVertical: space[2] },
  glyph: {
    width: 28,
    height: 28,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pad: { paddingVertical: space[2] },
  confirm: { gap: space[2], padding: space[4], borderRadius: radius.md, backgroundColor: colors.surface },
})
