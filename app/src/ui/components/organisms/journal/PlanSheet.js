import { Pressable, StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Chip from '@/ui/components/base/Chip'
import Icon from '@/ui/components/base/Icon'
import Row from '@/ui/components/base/Row'
import SportIcon from '@/ui/components/base/SportIcon'
import Text from '@/ui/components/base/Text'
import Sheet from '@/ui/components/base/Sheet'
import { usePlanSheet } from '@/ui/hooks/usePlanSheet'
import { useT } from '@/ui/i18n'
import { radius, space, makeStyles, rem } from '@/ui/theme'

// Plan one day (brief §6.9): pick routines (several allowed, none = rest), then "only this date" or
// "every <weekday> from now". Past workouts never change. Mount with a fresh `key` per opening.
// Props: visible, date (ymd), scope ('date' | 'series'), plan, routines, todayKey, onClose, onSave(ids, scope)
export default function PlanSheet(props) {
  const st = useSt()
  const p = usePlanSheet(props)
  const t = useT()
  return (
    <Sheet
      visible={props.visible}
      onClose={props.onClose}
      overline={t('plan.overline')}
      title={p.title}
      footer={<Button onPress={p.save}>{p.saveLabel}</Button>}
    >
      <Text variant="label">{t('plan.routines')}</Text>
      {p.rows.map(r => (
        <Pressable
          key={r.id}
          onPress={r.toggle}
          style={[st.planSheet__item, r.on && st['planSheet__item--selected']]}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: r.on }}
          accessibilityLabel={r.title}
        >
          <SportIcon sport={r.sport} size="sm" />
          <View style={st.planSheet__info}>
            <Text weight="semibold" numberOfLines={1}>
              {r.title}
            </Text>
            <Text variant="dim">{r.sub}</Text>
          </View>
          <View style={[st.planSheet__check, r.on && st['planSheet__check--selected']]}>
            {r.on && <Icon name="checkmark" size="xs" tone="inverse" />}
          </View>
        </Pressable>
      ))}
      <Text variant="dim">{p.summary}</Text>
      <Text variant="label">{t('plan.repeat')}</Text>
      <Row wrap gap={2}>
        {p.scopes.map(s => (
          <Chip key={s.id} size="sm" active={s.active} onPress={s.onPress}>
            {s.label}
          </Chip>
        ))}
      </Row>
    </Sheet>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    planSheet__item: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      minHeight: rem(3.5),
      paddingHorizontal: space[2],
      borderRadius: radius.md,
    },
    'planSheet__item--selected': { backgroundColor: colors.surface },
    planSheet__info: { flex: 1, minWidth: 0 },
    planSheet__check: {
      width: rem(1.5),
      height: rem(1.5),
      borderRadius: radius.sm,
      borderWidth: 1.5,
      borderColor: colors.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
    },
    'planSheet__check--selected': { backgroundColor: colors.accent, borderColor: colors.accent },
  }),
)
