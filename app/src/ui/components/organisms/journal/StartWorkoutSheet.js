import { Pressable, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Icon from '@/ui/components/base/Icon'
import Input from '@/ui/components/base/Input'
import Row from '@/ui/components/base/Row'
import SportIcon from '@/ui/components/base/SportIcon'
import Text from '@/ui/components/base/Text'
import Sheet from '@/ui/components/base/Sheet'
import { useStartWorkout } from '@/ui/hooks/useStartWorkout'
import { useT } from '@/ui/i18n'
import { radius, space, makeStyles, rem } from '@/ui/theme'

// Start Workout choice (brief §6.2): Scheduled / Empty / Routine / Repeat.
// With a workout already running it only offers Resume or Discard (confirmed): never a silent overwrite.
// Props: visible, onClose, today (routines planned today, not done), routines, recent (entries with exercises), active (session | null),
// onStart(from), onResume(), onDiscard(), error (starting failed)
export default function StartWorkoutSheet(props) {
  const st = useSt()
  const { visible, onClose, onResume, error } = props
  const s = useStartWorkout(props)
  const t = useT()

  if (s.active) {
    return (
      <Sheet visible={visible} onClose={onClose} overline={t('start.inProgress')} title={s.active.title} error={error}>
        <Text variant="muted">{s.active.status}</Text>
        {s.confirm ? (
          <View style={st.startWorkoutSheet__confirm}>
            <Text weight="semibold">{t('start.discardQ')}</Text>
            <Text variant="muted">{s.active.lossText}</Text>
            <Row>
              <Button variant="danger" fill onPress={s.discard}>
                {t('common.discard')}
              </Button>
              <Button variant="secondary" fill onPress={s.keep}>
                {t('common.keep')}
              </Button>
            </Row>
          </View>
        ) : (
          <Row>
            <Button fill onPress={onResume}>
              {t('resume.action')}
            </Button>
            <Button variant="secondary" fill onPress={s.askDiscard}>
              {t('start.discardMenu')}
            </Button>
          </Row>
        )}
      </Sheet>
    )
  }

  return (
    <Sheet visible={visible} onClose={onClose} overline={t('nav.journal')} title={t('log.start')} error={error}>
      {s.canSearch && (
        <Input
          value={s.query}
          onChangeText={s.setQuery}
          placeholder={t('start.search')}
          accessibilityLabel={t('start.search')}
          autoCorrect={false}
          autoCapitalize="none"
        />
      )}
      {s.showScheduled && (
        <Group title={t('start.scheduled')}>
          {s.today.map(o => (
            <Option key={o.id} {...o} />
          ))}
          {!s.today.length && (
            <View style={st.startWorkoutSheet__empty}>
              <Text variant="muted">{t(s.searching ? 'start.noMatch' : 'start.nothing')}</Text>
            </View>
          )}
        </Group>
      )}

      <Group>
        <Option icon="add" title={t('start.empty')} sub={t('start.emptySub')} onPress={s.startEmpty} />
      </Group>

      {s.routines.length > 0 && (
        <Group title={t('plan.routines')}>
          {s.routines.map(o => (
            <Option key={o.id} {...o} />
          ))}
        </Group>
      )}

      {s.recent.length > 0 && (
        <Group title={t('start.repeat')}>
          {s.recent.map(o => (
            <Option key={o.id} {...o} />
          ))}
        </Group>
      )}
    </Sheet>
  )
}

function Group({ title, children }) {
  const st = useSt()
  return (
    <View style={st.startWorkoutSheet__group}>
      {!!title && <Text variant="overline">{title}</Text>}
      {children}
    </View>
  )
}

function Option({ sport, icon, title, sub, onPress }) {
  const st = useSt()
  const t = useT()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('start.startX', { title })}
      style={({ pressed }) => [st.startWorkoutSheet__option, pressed && st['startWorkoutSheet__option--pressed']]}
    >
      {sport ? (
        <SportIcon sport={sport} size="sm" />
      ) : (
        <View style={st.startWorkoutSheet__glyph}>
          <Icon name={icon} size="sm" tone="muted" />
        </View>
      )}
      <View style={st.startWorkoutSheet__info}>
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

const useSt = makeStyles(colors =>
  StyleSheet.create({
    startWorkoutSheet__info: { flex: 1, minWidth: 0 },
    'startWorkoutSheet__option--pressed': { opacity: 0.7 },
    startWorkoutSheet__group: { gap: space[1], paddingTop: space[2] },
    startWorkoutSheet__option: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      minHeight: rem(3.5),
      paddingVertical: space[2],
    },
    startWorkoutSheet__glyph: {
      width: rem(1.75),
      height: rem(1.75),
      borderRadius: radius.md,
      backgroundColor: colors.surface2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    startWorkoutSheet__empty: { paddingVertical: space[2] },
    startWorkoutSheet__confirm: {
      gap: space[2],
      padding: space[4],
      borderRadius: radius.md,
      backgroundColor: colors.surface,
    },
  }),
)
