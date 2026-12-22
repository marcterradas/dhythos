import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Icon from '@/ui/components/base/Icon'
import Sheet from '@/ui/components/base/Sheet'
import Text from '@/ui/components/base/Text'
import { radius, space, touch, makeStyles, rem } from '@/ui/theme'
import type { SelectProps as Props, SelectOption } from '@/ui/components/types'

function useSelect(options: SelectOption[]) {
  const [open, setOpen] = useState(false)
  return {
    open,
    show: () => setOpen(true),
    hide: () => setOpen(false),
    current: options.find(o => o.active)?.label ?? options[0]?.label,
    pick: (o: SelectOption) => () => {
      setOpen(false)
      o.onPress()
    },
  }
}

export default function Select({ label, options }: Props) {
  const st = useSt()
  const s = useSelect(options)
  return (
    <>
      <Pressable
        style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
          st.select,
          hovered && st['select--hovered'],
          pressed && st['select--pressed'],
        ]}
        onPress={s.show}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${s.current}`}
      >
        <Text variant="small" weight="semibold">
          {s.current}
        </Text>
        <Icon name="chevron-down" size="sm" tone="muted" />
      </Pressable>
      <Sheet visible={s.open} onClose={s.hide} title={label}>
        <View accessibilityRole="radiogroup" accessibilityLabel={label}>
          {options.map((o, i) => (
            <Pressable
              key={o.id}
              style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
                st.select__option,
                i > 0 && st['select__option--separated'],
                hovered && st['select__option--hovered'],
                pressed && st['select--pressed'],
              ]}
              onPress={s.pick(o)}
              accessibilityRole="radio"
              aria-checked={!!o.active}
            >
              <Text weight={o.active ? 'semibold' : 'regular'} fill>
                {o.label}
              </Text>
              {!!o.active && <Icon name="checkmark" />}
            </Pressable>
          ))}
        </View>
      </Sheet>
    </>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    select: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[1],
      minHeight: touch,
      paddingHorizontal: space[3],
      backgroundColor: colors.surface2,
      borderRadius: radius.md,
      alignSelf: 'flex-start',
    },
    'select--hovered': { backgroundColor: colors.surfaceHover },
    'select--pressed': { opacity: 0.7 },
    select__option: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space[3],
      minHeight: rem(3.25),
      paddingHorizontal: space[2],
    },
    'select__option--separated': { borderTopWidth: 1, borderTopColor: colors.border },
    'select__option--hovered': { backgroundColor: colors.surfaceHover },
  }),
)
