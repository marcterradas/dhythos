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
import { radius, space, makeStyles } from '@/ui/theme'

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
          style={[st.row, r.on && st.rowOn]}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: r.on }}
          accessibilityLabel={r.title}
        >
          <SportIcon sport={r.sport} size="sm" />
          <View style={st.grow}>
            <Text weight="semibold" numberOfLines={1}>
              {r.title}
            </Text>
            <Text variant="dim">{r.sub}</Text>
          </View>
          <View style={[st.check, r.on && st.checkOn]}>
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
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      minHeight: 56,
      paddingHorizontal: space[2],
      borderRadius: radius.md,
    },
    rowOn: { backgroundColor: colors.surface },
    grow: { flex: 1, minWidth: 0 },
    check: {
      width: 24,
      height: 24,
      borderRadius: radius.sm,
      borderWidth: 1.5,
      borderColor: colors.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  }),
)
